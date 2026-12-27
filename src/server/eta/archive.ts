import { createHash, randomUUID } from 'node:crypto';
import {
  copyFile,
  mkdir,
  open,
  readFile,
  readdir,
  rename,
  rm,
  stat,
  writeFile,
} from 'node:fs/promises';
import { hostname } from 'node:os';
import { dirname, join } from 'node:path';
import { patternReference } from '../route-patterns.js';
import {
  COLLECTOR_VERSION,
  OBSERVATION_SCHEMA,
  type Observation,
  type Operation,
} from './observations.js';

export interface ResponseRecord {
  type: 'response';
  operation: Operation;
  lineId: string;
  requestedAt: string;
  receivedAt: string;
  sourceGeneration: string | null;
  generatedAt: string | null;
  status: 'ok' | 'empty' | 'invalid' | 'error';
  errorCode?: string;
  responseId: string;
  observationCount: number;
  rejectedCount: number;
}
export interface ObservationRecord {
  type: 'observation';
  responseId: string;
  receivedAt: string;
  observation: Observation;
  conflict: boolean;
}
export type ArchiveRecord = ResponseRecord | ObservationRecord;
export interface Manifest {
  schemaVersion: number;
  collectorVersion: string;
  batchId: string;
  runId: string;
  sequence: number;
  catalogSha256: string;
  sourceGtfsSha256: string | null;
  startedAt: string;
  endedAt: string;
  sha256: string;
  bytes: number;
  records: number;
  responses: number;
  observations: number;
  rejected: number;
  duplicates: number;
  conflicts: number;
  gapSeconds: number | null;
}
export interface BatchInput {
  runId: string;
  startedAt: string;
  endedAt: string;
  responses: Array<{ response: ResponseRecord; observations: Observation[] }>;
}

const digest = (value: string | Buffer) => createHash('sha256').update(value).digest('hex');
const numberName = (sequence: number) => String(sequence).padStart(12, '0');
const validSequence = (name: string) => /^\d{12}\.jsonl$/.test(name);

export class ObservationArchive {
  private sequence = 0;
  private readonly seen = new Set<string>();
  private readonly conflicts = new Map<string, string>();
  private lastEndedAt: string | null = null;
  private catalogSha256 = '';
  private sourceGtfsSha256: string | null = null;
  private locked = false;
  private unhealthy = false;
  private lockOwner = '';

  constructor(
    private readonly root: string,
    private readonly catalogPath: string,
    private readonly hooks: { afterBatchRename?: () => Promise<void> } = {},
  ) {}

  private get batches() {
    return join(this.root, 'batches');
  }
  private get snapshots() {
    return join(this.root, 'snapshots');
  }

  async open(): Promise<void> {
    if (this.locked) throw new Error('ARCHIVE_ALREADY_OPEN');
    await mkdir(this.batches, { recursive: true });
    await mkdir(this.snapshots, { recursive: true });
    const lockPath = join(this.root, 'collector.lock');
    try {
      const prior = JSON.parse(await readFile(lockPath, 'utf8')) as { pid?: number; host?: string };
      if (prior.host === hostname() && Number.isInteger(prior.pid)) {
        try {
          process.kill(prior.pid!, 0);
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code === 'ESRCH') await rm(lockPath);
          else throw error;
        }
      }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    const lock = await open(lockPath, 'wx');
    try {
      this.lockOwner = randomUUID();
      await lock.writeFile(
        JSON.stringify({
          pid: process.pid,
          host: hostname(),
          owner: this.lockOwner,
          openedAt: new Date().toISOString(),
        }),
      );
      await lock.sync();
      await lock.close();
      this.locked = true;
      await this.snapshotCatalog();
      await this.recover();
    } catch (error) {
      await lock.close().catch(() => undefined);
      await rm(lockPath, { force: true });
      this.locked = false;
      throw error;
    }
  }

  async close(): Promise<void> {
    if (!this.locked) return;
    this.locked = false;
    const lockPath = join(this.root, 'collector.lock');
    const current = JSON.parse(await readFile(lockPath, 'utf8')) as { owner?: string };
    if (current.owner !== this.lockOwner) throw new Error('ARCHIVE_LOCK_OWNER_CHANGED');
    await rm(lockPath);
  }

  private async snapshotCatalog(): Promise<void> {
    const data = await readFile(this.catalogPath);
    const catalog = JSON.parse(data.toString('utf8')) as {
      metadata?: { archiveSha256?: unknown; patternsFile?: unknown };
    };
    this.catalogSha256 = digest(data);
    this.sourceGtfsSha256 =
      typeof catalog.metadata?.archiveSha256 === 'string' ? catalog.metadata.archiveSha256 : null;
    if (catalog.metadata?.patternsFile !== undefined) {
      const name = catalog.metadata.patternsFile;
      if (
        typeof name !== 'string' ||
        !this.sourceGtfsSha256 ||
        !/^sptrans-patterns-[a-f0-9]{64}(?:-[a-f0-9]{64})?\.json\.gz$/.test(name) ||
        !/^[a-f0-9]{64}$/.test(this.sourceGtfsSha256)
      )
        throw new Error('INVALID_PATTERN_REFERENCE');
      const bytes = await readFile(join(dirname(this.catalogPath), name));
      if (!patternReference(name, this.sourceGtfsSha256, bytes))
        throw new Error('PATTERN_SNAPSHOT_INTEGRITY_FAILURE');
      const target = join(this.snapshots, name);
      try {
        await writeFile(target, bytes, { flag: 'wx' });
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
      }
      if (digest(await readFile(target)) !== digest(bytes))
        throw new Error('PATTERN_SNAPSHOT_INTEGRITY_FAILURE');
    }
    const target = join(this.snapshots, `${this.catalogSha256}.json`);
    try {
      await stat(target);
    } catch {
      const temporary = `${target}.${process.pid}.tmp`;
      await copyFile(this.catalogPath, temporary);
      const copied = await readFile(temporary);
      if (digest(copied) !== this.catalogSha256) throw new Error('CATALOG_CHANGED_DURING_COPY');
      await rename(temporary, target);
      await this.syncDirectory(this.snapshots);
    }
  }

  private async recover(): Promise<void> {
    const existingQuarantine = await readdir(join(this.root, 'quarantine')).catch(
      (error: unknown) => {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [] as string[];
        throw error;
      },
    );
    if (existingQuarantine.some((name) => name.endsWith('.corrupt')))
      throw new Error('ARCHIVE_QUARANTINE_REQUIRES_OPERATOR');
    const names = (await readdir(this.batches)).filter(validSequence).sort();
    for (const name of names) {
      try {
        const base = name.slice(0, -6);
        const content = await readFile(join(this.batches, name), 'utf8');
        let manifest: Manifest;
        try {
          manifest = JSON.parse(
            await readFile(join(this.batches, `${base}.manifest.json`), 'utf8'),
          ) as Manifest;
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
          const parsed = JSON.parse(content) as { manifest: Manifest; records: ArchiveRecord[] };
          manifest = parsed.manifest;
          if (manifest.sha256 !== digest(JSON.stringify(parsed.records) + '\n'))
            throw new Error('ORPHAN_BATCH_INVALID', { cause: error });
          await this.writeAtomic(
            join(this.batches, `${base}.manifest.json`),
            JSON.stringify(manifest) + '\n',
          );
        }
        const parsed = JSON.parse(content) as { manifest: Manifest; records: ArchiveRecord[] };
        if (
          manifest.batchId !== base ||
          manifest.sequence !== Number(base) ||
          manifest.sha256 !== digest(JSON.stringify(parsed.records) + '\n') ||
          parsed.manifest.sha256 !== manifest.sha256 ||
          !(await this.snapshotExists(manifest.catalogSha256))
        )
          throw new Error('BATCH_INTEGRITY_FAILURE');
        this.sequence = Math.max(this.sequence, manifest.sequence);
        this.lastEndedAt = manifest.endedAt;
        for (const record of parsed.records)
          if (record.type === 'observation') {
            this.seen.add(record.observation.eventId);
            if (record.observation.conflictKey)
              this.conflicts.set(record.observation.conflictKey, record.observation.eventId);
          }
      } catch (error) {
        const quarantine = join(this.root, 'quarantine');
        await mkdir(quarantine, { recursive: true });
        for (const original of [name, name.replace(/\.jsonl$/, '.manifest.json')]) {
          const path = join(this.batches, original);
          try {
            await rename(path, join(quarantine, `${original}.${randomUUID()}.corrupt`));
          } catch (moveError) {
            if ((moveError as NodeJS.ErrnoException).code !== 'ENOENT') throw moveError;
          }
        }
        throw new Error('BATCH_QUARANTINED', { cause: error });
      }
    }
    // Temp files are never replayed. Quarantine them for inspection.
    const leftovers = (await readdir(this.batches)).filter((name) => name.endsWith('.tmp'));
    if (leftovers.length) {
      await mkdir(join(this.root, 'quarantine'), { recursive: true });
      for (const name of leftovers)
        await rename(join(this.batches, name), join(this.root, 'quarantine', name));
    }
  }

  private async snapshotExists(sha: string): Promise<boolean> {
    try {
      return (await stat(join(this.snapshots, `${sha}.json`))).isFile();
    } catch {
      return false;
    }
  }

  private async writeAtomic(path: string, content: string): Promise<void> {
    const temp = `${path}.${process.pid}.tmp`;
    const handle = await open(temp, 'wx');
    try {
      await handle.writeFile(content);
      await handle.sync();
    } finally {
      await handle.close();
    }
    await rename(temp, path);
    await this.syncDirectory(dirname(path));
  }

  private async syncDirectory(path: string): Promise<void> {
    const directory = await open(path, 'r');
    try {
      await directory.sync();
    } finally {
      await directory.close();
    }
  }

  async append(input: BatchInput): Promise<Manifest> {
    if (!this.locked) throw new Error('ARCHIVE_NOT_OPEN');
    if (this.unhealthy) throw new Error('ARCHIVE_REOPEN_REQUIRED');
    const records: ArchiveRecord[] = [];
    const batchSeen = new Set<string>();
    const batchConflicts = new Map<string, string>();
    let duplicates = 0;
    let conflicts = 0;
    for (const { response, observations } of input.responses) {
      records.push(response);
      for (const observation of observations) {
        if (this.seen.has(observation.eventId) || batchSeen.has(observation.eventId)) {
          duplicates++;
          continue;
        }
        batchSeen.add(observation.eventId);
        const prior = observation.conflictKey
          ? (batchConflicts.get(observation.conflictKey) ??
            this.conflicts.get(observation.conflictKey))
          : undefined;
        const conflict = prior !== undefined && prior !== observation.eventId;
        if (conflict) conflicts++;
        if (observation.conflictKey)
          batchConflicts.set(observation.conflictKey, observation.eventId);
        records.push({
          type: 'observation',
          responseId: response.responseId,
          receivedAt: response.receivedAt,
          observation,
          conflict,
        });
      }
    }
    const sequence = this.sequence + 1;
    const batchId = numberName(sequence);
    const payload = JSON.stringify(records) + '\n';
    const gapSeconds =
      this.lastEndedAt === null
        ? null
        : Math.max(
            0,
            Math.round((Date.parse(input.startedAt) - Date.parse(this.lastEndedAt)) / 1000),
          );
    const manifest: Manifest = {
      schemaVersion: OBSERVATION_SCHEMA,
      collectorVersion: COLLECTOR_VERSION,
      batchId,
      runId: input.runId,
      sequence,
      catalogSha256: this.catalogSha256,
      sourceGtfsSha256: this.sourceGtfsSha256,
      startedAt: input.startedAt,
      endedAt: input.endedAt,
      sha256: digest(payload),
      bytes: Buffer.byteLength(payload),
      records: records.length,
      responses: records.filter((value) => value.type === 'response').length,
      observations: records.filter((value) => value.type === 'observation').length,
      rejected: input.responses.reduce((sum, value) => sum + value.response.rejectedCount, 0),
      duplicates,
      conflicts,
      gapSeconds,
    };
    const target = join(this.batches, `${batchId}.jsonl`);
    try {
      await this.writeAtomic(target, JSON.stringify({ manifest, records }) + '\n');
      await this.hooks.afterBatchRename?.();
      await this.writeAtomic(
        join(this.batches, `${batchId}.manifest.json`),
        JSON.stringify(manifest) + '\n',
      );
    } catch (error) {
      this.unhealthy = true;
      throw error;
    }
    this.sequence = sequence;
    this.lastEndedAt = input.endedAt;
    for (const record of records)
      if (record.type === 'observation') {
        this.seen.add(record.observation.eventId);
        if (record.observation.conflictKey)
          this.conflicts.set(record.observation.conflictKey, record.observation.eventId);
      }
    return manifest;
  }

  async *replay(
    asOf: string,
  ): AsyncGenerator<{ sequence: number; ordinal: number; record: ArchiveRecord }> {
    if (!this.locked) throw new Error('ARCHIVE_NOT_OPEN');
    for (let sequence = 1; sequence <= this.sequence; sequence++) {
      const name = numberName(sequence);
      const parsed = JSON.parse(await readFile(join(this.batches, `${name}.jsonl`), 'utf8')) as {
        records: ArchiveRecord[];
      };
      for (const [ordinal, record] of parsed.records.entries()) {
        if (record && record.receivedAt <= asOf) yield { sequence, ordinal, record };
      }
    }
  }

  async exportTo(destination: string): Promise<void> {
    if (!this.locked) throw new Error('ARCHIVE_NOT_OPEN');
    await mkdir(join(destination, 'batches'), { recursive: true });
    await mkdir(join(destination, 'snapshots'), { recursive: true });
    for (const name of await readdir(this.batches))
      if (/^\d{12}\.(jsonl|manifest\.json)$/.test(name))
        await copyFile(join(this.batches, name), join(destination, 'batches', name));
    for (const name of await readdir(this.snapshots))
      if (
        /^[a-f0-9]{64}\.json$/.test(name) ||
        /^sptrans-patterns-[a-f0-9]{64}(?:-[a-f0-9]{64})?\.json\.gz$/.test(name)
      )
        await copyFile(join(this.snapshots, name), join(destination, 'snapshots', name));
    await readFile(join(destination, 'snapshots', `${this.catalogSha256}.json`));
  }
}
