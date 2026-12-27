import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { patternReference } from '../route-patterns.js';
import { BlobServiceClient, type ContainerClient } from '@azure/storage-blob';
import type { ArchiveRecord, BatchInput, Manifest, ObservationRecord } from './archive.js';
import { COLLECTOR_VERSION, OBSERVATION_SCHEMA } from './observations.js';

const sha256 = (data: Buffer | string) => createHash('sha256').update(data).digest('hex');
const saoPauloDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});
const localDay = (date: Date) => saoPauloDate.format(date);
const existing = (error: unknown) =>
  typeof error === 'object' &&
  error !== null &&
  'statusCode' in error &&
  (error.statusCode === 409 || error.statusCode === 412);

export class BlobObservationArchive {
  private readonly primary: ContainerClient;
  private readonly exports: ContainerClient;
  private snapshot: { sha: string; sourceSha: string | null } | null = null;

  constructor(
    service: BlobServiceClient,
    private readonly catalogPath: string,
    private readonly sourceGtfsPath?: string,
    primaryName = 'eta-observations',
    exportName = 'eta-exports',
  ) {
    this.primary = service.getContainerClient(primaryName);
    this.exports = service.getContainerClient(exportName);
  }

  async prepare(): Promise<void> {
    if (this.snapshot) return;
    await this.primary.createIfNotExists({ access: undefined });
    await this.exports.createIfNotExists({ access: undefined });
    const bytes = await readFile(this.catalogPath);
    const catalog = JSON.parse(bytes.toString('utf8')) as {
      metadata?: { archiveSha256?: unknown; patternsFile?: unknown };
    };
    const sha = sha256(bytes);
    const name = `snapshots/${sha}.json`;
    try {
      await this.primary
        .getBlockBlobClient(name)
        .upload(bytes, bytes.length, { conditions: { ifNoneMatch: '*' } });
    } catch (error) {
      if (!existing(error)) throw error;
    }
    if (sha256(await this.download(this.primary, name)) !== sha)
      throw new Error('CATALOG_SNAPSHOT_INTEGRITY_FAILURE');
    const sourceSha =
      typeof catalog.metadata?.archiveSha256 === 'string' ? catalog.metadata.archiveSha256 : null;
    if (catalog.metadata?.patternsFile !== undefined) {
      const file = catalog.metadata.patternsFile;
      if (
        typeof file !== 'string' ||
        !sourceSha ||
        !/^[a-f0-9]{64}$/.test(sourceSha) ||
        !/^sptrans-patterns-[a-f0-9]{64}(?:-[a-f0-9]{64})?\.json\.gz$/.test(file)
      )
        throw new Error('INVALID_PATTERN_REFERENCE');
      const geometry = await readFile(join(dirname(this.catalogPath), file));
      if (!patternReference(file, sourceSha, geometry))
        throw new Error('PATTERN_SNAPSHOT_INTEGRITY_FAILURE');
      const name = `snapshots/${file}`;
      try {
        await this.primary
          .getBlockBlobClient(name)
          .upload(geometry, geometry.length, { conditions: { ifNoneMatch: '*' } });
      } catch (error) {
        if (!existing(error)) throw error;
      }
      if (sha256(await this.download(this.primary, name)) !== sha256(geometry))
        throw new Error('PATTERN_SNAPSHOT_INTEGRITY_FAILURE');
    }
    if (sourceSha) {
      const source = this.primary.getBlockBlobClient(`gtfs/${sourceSha}.zip`);
      if (!(await source.exists())) {
        if (!this.sourceGtfsPath) throw new Error('GTFS_SOURCE_ARTIFACT_REQUIRED');
        const archive = await readFile(this.sourceGtfsPath);
        if (sha256(archive) !== sourceSha) throw new Error('GTFS_SOURCE_HASH_MISMATCH');
        try {
          await source.upload(archive, archive.length, { conditions: { ifNoneMatch: '*' } });
        } catch (error) {
          if (!existing(error)) throw error;
        }
      }
      if (sha256(await this.download(this.primary, `gtfs/${sourceSha}.zip`)) !== sourceSha)
        throw new Error('GTFS_SOURCE_INTEGRITY_FAILURE');
    }
    this.snapshot = { sha, sourceSha };
  }

  private async download(container: ContainerClient, name: string): Promise<Buffer> {
    return container.getBlockBlobClient(name).downloadToBuffer();
  }

  async append(input: BatchInput): Promise<Manifest> {
    if (!this.snapshot) throw new Error('BLOB_ARCHIVE_NOT_PREPARED');
    const minute = input.startedAt.slice(0, 16).replaceAll('-', '').replaceAll(':', '');
    const lineId = input.responses[0]?.response.lineId;
    if (!lineId || input.responses.some((row) => row.response.lineId !== lineId))
      throw new Error('BATCH_LINE_MISMATCH');
    const batchId = `${minute}Z-${lineId}`;
    const day = localDay(new Date(input.startedAt));
    const base = `batches/${day}/${batchId}`;
    const manifestName = `${base}.manifest.json`;
    const dataName = `${base}.jsonl`;
    const manifestBlob = this.primary.getBlockBlobClient(manifestName);
    if (await manifestBlob.exists()) {
      const prior = JSON.parse(
        (await this.download(this.primary, manifestName)).toString(),
      ) as Manifest;
      const saved = await this.download(this.primary, dataName);
      if (prior.batchId !== batchId || sha256(saved) !== prior.sha256)
        throw new Error('BLOB_BATCH_INTEGRITY_FAILURE');
      return prior;
    }

    const records: ArchiveRecord[] = [];
    const seen = new Set<string>();
    let duplicates = 0;
    for (const { response, observations } of input.responses) {
      records.push(response);
      for (const observation of observations) {
        if (seen.has(observation.eventId)) {
          duplicates++;
          continue;
        }
        seen.add(observation.eventId);
        records.push({
          type: 'observation',
          responseId: response.responseId,
          receivedAt: response.receivedAt,
          observation,
          conflict: false,
        });
      }
    }
    const content = records.map((record) => JSON.stringify(record)).join('\n') + '\n';
    const manifest: Manifest = {
      schemaVersion: OBSERVATION_SCHEMA,
      collectorVersion: COLLECTOR_VERSION,
      batchId,
      runId: input.runId,
      sequence: Math.floor(Date.parse(input.startedAt) / 60000),
      catalogSha256: this.snapshot.sha,
      sourceGtfsSha256: this.snapshot.sourceSha,
      startedAt: input.startedAt,
      endedAt: input.endedAt,
      sha256: sha256(content),
      bytes: Buffer.byteLength(content),
      records: records.length,
      responses: records.filter((row) => row.type === 'response').length,
      observations: records.filter((row) => row.type === 'observation').length,
      rejected: input.responses.reduce((sum, value) => sum + value.response.rejectedCount, 0),
      duplicates,
      conflicts: 0,
      gapSeconds: null,
    };
    const batchBlob = this.primary.getBlockBlobClient(dataName);
    try {
      await batchBlob.upload(content, Buffer.byteLength(content), {
        conditions: { ifNoneMatch: '*' },
        metadata: { manifest: Buffer.from(JSON.stringify(manifest)).toString('base64url') },
      });
    } catch (error) {
      if (!existing(error)) throw error;
    }
    // A retry after a crash finalizes the original batch, never overwrites it.
    const saved = await this.download(this.primary, dataName);
    const savedSha = sha256(saved);
    if (savedSha !== manifest.sha256) {
      const original = saved
        .toString('utf8')
        .trimEnd()
        .split('\n')
        .map((row) => JSON.parse(row) as ArchiveRecord);
      const first = original.find((row) => row.type === 'response');
      if (!first) throw new Error('ORPHAN_BLOB_INVALID');
      // The original manifest is embedded in metadata for orphan recovery.
      const metadata = await batchBlob.getProperties();
      const encoded = metadata.metadata?.manifest;
      if (!encoded) throw new Error('ORPHAN_BLOB_MISSING_MANIFEST');
      const prior = JSON.parse(Buffer.from(encoded, 'base64url').toString()) as Manifest;
      if (prior.batchId !== batchId || prior.sha256 !== savedSha)
        throw new Error('ORPHAN_BLOB_INTEGRITY_FAILURE');
      await this.uploadManifest(manifestName, prior);
      return prior;
    }
    await this.uploadManifest(manifestName, manifest);
    return manifest;
  }

  private async uploadManifest(name: string, manifest: Manifest): Promise<void> {
    const content = JSON.stringify(manifest) + '\n';
    try {
      await this.primary
        .getBlockBlobClient(name)
        .upload(content, Buffer.byteLength(content), { conditions: { ifNoneMatch: '*' } });
    } catch (error) {
      if (!existing(error)) throw error;
    }
  }

  async *replay(
    asOf: string,
    source: 'primary' | 'exports' = 'primary',
  ): AsyncGenerator<{ sequence: number; ordinal: number; record: ArchiveRecord }> {
    const container = source === 'primary' ? this.primary : this.exports;
    const seen = new Set<string>();
    const conflicts = new Map<string, string>();
    const names: string[] = [];
    for await (const blob of container.listBlobsFlat({ prefix: 'batches/' }))
      if (blob.name.endsWith('.manifest.json')) names.push(blob.name);
    for (const name of names.sort()) {
      const manifest = JSON.parse((await this.download(container, name)).toString()) as Manifest;
      const content = await this.download(container, name.replace(/\.manifest\.json$/, '.jsonl'));
      if (sha256(content) !== manifest.sha256) throw new Error('BLOB_BATCH_INTEGRITY_FAILURE');
      const records = content
        .toString('utf8')
        .trimEnd()
        .split('\n')
        .map((line) => JSON.parse(line) as ArchiveRecord);
      for (const [ordinal, record] of records.entries()) {
        if (!record || record.receivedAt > asOf) continue;
        if (record.type === 'observation') {
          if (seen.has(record.observation.eventId)) continue;
          seen.add(record.observation.eventId);
          const key = record.observation.conflictKey;
          const prior = key ? conflicts.get(key) : undefined;
          if (key) conflicts.set(key, record.observation.eventId);
          const resolved: ObservationRecord = {
            ...record,
            conflict: prior !== undefined && prior !== record.observation.eventId,
          };
          yield { sequence: manifest.sequence, ordinal, record: resolved };
        } else yield { sequence: manifest.sequence, ordinal, record };
      }
    }
  }

  async summarizeDay(day: string): Promise<{
    day: string;
    plannedCycles: number;
    collectedCycles: number;
    missingCycles: number;
    responses: number;
    emptyResponses: number;
    invalidResponses: number;
    errorResponses: number;
    uniqueObservations: number;
    duplicates: number;
    conflicts: number;
    rejected: number;
    payloadBytes: number;
    gpsAgeP90Seconds: number | null;
  }> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('INVALID_REPORT_DAY');
    const plannedCycles = 19 * 60;
    const minutes = new Set<string>();
    const seen = new Set<string>();
    const conflictKeys = new Map<string, string>();
    const ages: number[] = [];
    let responses = 0,
      emptyResponses = 0,
      invalidResponses = 0,
      errorResponses = 0;
    let uniqueObservations = 0,
      duplicates = 0,
      conflicts = 0,
      rejected = 0,
      payloadBytes = 0;
    const names: string[] = [];
    for await (const blob of this.primary.listBlobsFlat({ prefix: `batches/${day}/` }))
      if (blob.name.endsWith('.manifest.json')) names.push(blob.name);
    names.sort();
    for (let offset = 0; offset < names.length; offset += 8) {
      const group = names.slice(offset, offset + 8);
      const batches = await Promise.all(
        group.map(async (name) => {
          const manifest = JSON.parse(
            (await this.download(this.primary, name)).toString(),
          ) as Manifest;
          const content = await this.download(
            this.primary,
            name.replace(/\.manifest\.json$/, '.jsonl'),
          );
          if (sha256(content) !== manifest.sha256)
            throw new Error('REPORT_BATCH_INTEGRITY_FAILURE');
          return { manifest, content };
        }),
      );
      for (const { manifest, content } of batches) {
        minutes.add(manifest.startedAt.slice(0, 16));
        payloadBytes += content.length;
        for (const line of content.toString('utf8').trimEnd().split('\n')) {
          const record = JSON.parse(line) as ArchiveRecord;
          if (record.type === 'response') {
            responses++;
            rejected += record.rejectedCount;
            if (record.status === 'empty') emptyResponses++;
            if (record.status === 'invalid') invalidResponses++;
            if (record.status === 'error') errorResponses++;
          } else {
            if (seen.has(record.observation.eventId)) {
              duplicates++;
              continue;
            }
            seen.add(record.observation.eventId);
            uniqueObservations++;
            const key = record.observation.conflictKey;
            const prior = key ? conflictKeys.get(key) : undefined;
            if (prior && prior !== record.observation.eventId) conflicts++;
            if (key) conflictKeys.set(key, record.observation.eventId);
            if (record.observation.capturedAt) {
              const age =
                (Date.parse(record.receivedAt) - Date.parse(record.observation.capturedAt)) / 1000;
              if (Number.isFinite(age) && age >= 0) ages.push(age);
            }
          }
        }
      }
    }
    ages.sort((a, b) => a - b);
    return {
      day,
      plannedCycles,
      collectedCycles: minutes.size,
      missingCycles: Math.max(0, plannedCycles - minutes.size),
      responses,
      emptyResponses,
      invalidResponses,
      errorResponses,
      uniqueObservations,
      duplicates,
      conflicts,
      rejected,
      payloadBytes,
      gpsAgeP90Seconds: ages.length ? ages[Math.ceil(ages.length * 0.9) - 1]! : null,
    };
  }

  async exportDay(day: string): Promise<{ copied: number; sha256: string }> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) throw new Error('INVALID_EXPORT_DAY');
    const markerName = `exports/${day}.json`;
    const markerBlob = this.exports.getBlockBlobClient(markerName);
    const names: string[] = [];
    for await (const blob of this.primary.listBlobsFlat({ prefix: `batches/${day}/` }))
      if (/\.(jsonl|manifest\.json)$/.test(blob.name)) names.push(blob.name);
    for await (const blob of this.primary.listBlobsFlat({ prefix: 'snapshots/' }))
      if (
        blob.name.endsWith('.json') ||
        /^snapshots\/sptrans-patterns-[a-f0-9]{64}(?:-[a-f0-9]{64})?\.json\.gz$/.test(blob.name)
      )
        names.push(blob.name);
    for await (const blob of this.primary.listBlobsFlat({ prefix: 'gtfs/' }))
      if (blob.name.endsWith('.zip')) names.push(blob.name);
    names.sort();
    const nameSet = new Set(names);
    for (const name of names) {
      if (name.endsWith('.jsonl') && !nameSet.has(name.replace(/\.jsonl$/, '.manifest.json')))
        throw new Error('EXPORT_ORPHAN_BATCH');
      if (
        name.endsWith('.manifest.json') &&
        !nameSet.has(name.replace(/\.manifest\.json$/, '.jsonl'))
      )
        throw new Error('EXPORT_MISSING_BATCH');
    }
    const checksums = new Map<string, string>();
    for (let offset = 0; offset < names.length; offset += 8) {
      const group = names.slice(offset, offset + 8);
      const completed = await Promise.all(
        group.map(async (name) => {
          const source = await this.download(this.primary, name);
          const target = this.exports.getBlockBlobClient(name);
          await target.upload(source, source.length);
          const restored = await this.download(this.exports, name);
          const hash = sha256(source);
          if (hash !== sha256(restored)) throw new Error('EXPORT_INTEGRITY_FAILURE');
          return [name, hash] as const;
        }),
      );
      for (const [name, hash] of completed) checksums.set(name, hash);
    }
    for (const name of names.filter((value) => value.endsWith('.manifest.json'))) {
      const manifest = JSON.parse((await this.download(this.primary, name)).toString()) as Manifest;
      const dataName = name.replace(/\.manifest\.json$/, '.jsonl');
      if (checksums.get(dataName) !== manifest.sha256)
        throw new Error('EXPORT_SOURCE_INTEGRITY_FAILURE');
    }
    const result = {
      copied: names.length,
      sha256: sha256(names.map((name) => `${name}:${checksums.get(name)}`).join('\n')),
    };
    const report = await this.summarizeDay(day);
    const marker =
      JSON.stringify({ day, ...result, report, exportedAt: new Date().toISOString() }) + '\n';
    await markerBlob.upload(marker, Buffer.byteLength(marker));
    return result;
  }

  async prunePrimary(beforeDay: string): Promise<number> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(beforeDay)) throw new Error('INVALID_RETENTION_DAY');
    let removed = 0;
    const days = new Set<string>();
    for await (const blob of this.primary.listBlobsFlat({ prefix: 'batches/' })) {
      const day = blob.name.split('/')[1];
      if (day && /^\d{4}-\d{2}-\d{2}$/.test(day) && day < beforeDay) days.add(day);
    }
    for (const day of [...days].sort()) {
      const marker = this.exports.getBlockBlobClient(`exports/${day}.json`);
      if (!(await marker.exists())) throw new Error(`EXPORT_REQUIRED_BEFORE_PRUNE:${day}`);
      const names: string[] = [];
      for await (const blob of this.primary.listBlobsFlat({ prefix: `batches/${day}/` }))
        if (/\.(jsonl|manifest\.json)$/.test(blob.name)) names.push(blob.name);
      for (const name of names) {
        const source = await this.download(this.primary, name);
        const copy = await this.download(this.exports, name);
        if (sha256(source) !== sha256(copy))
          throw new Error(`EXPORT_INTEGRITY_BEFORE_PRUNE:${day}`);
      }
      for await (const blob of this.primary.listBlobsFlat({ prefix: `batches/${day}/` })) {
        if (/\.(jsonl|manifest\.json)$/.test(blob.name)) {
          await this.primary.getBlockBlobClient(blob.name).deleteIfExists();
          removed++;
        }
      }
    }
    return removed;
  }

  async pruneExports(beforeDay: string): Promise<number> {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(beforeDay)) throw new Error('INVALID_RETENTION_DAY');
    let removed = 0;
    const days = new Set<string>();
    for await (const blob of this.exports.listBlobsFlat({ prefix: 'batches/' })) {
      const day = blob.name.split('/')[1];
      if (day && /^\d{4}-\d{2}-\d{2}$/.test(day) && day < beforeDay) days.add(day);
    }
    for (const day of [...days].sort()) {
      const marker = this.exports.getBlockBlobClient(`exports/${day}.json`);
      if (!(await marker.exists())) throw new Error(`EXPORT_MARKER_REQUIRED_BEFORE_PRUNE:${day}`);
      for await (const blob of this.primary.listBlobsFlat({ prefix: `batches/${day}/` }))
        if (/\.(jsonl|manifest\.json)$/.test(blob.name))
          throw new Error(`PRIMARY_BATCH_REQUIRES_PRUNE_FIRST:${day}`);
      for await (const blob of this.exports.listBlobsFlat({ prefix: `batches/${day}/` })) {
        if (/\.(jsonl|manifest\.json)$/.test(blob.name)) {
          await this.exports.getBlockBlobClient(blob.name).deleteIfExists();
          removed++;
        }
      }
      await marker.deleteIfExists();
    }
    return removed;
  }
}

export function blobArchiveFromEnvironment(catalogPath: string): BlobObservationArchive {
  const connection = process.env.AZURE_STORAGE_CONNECTION_STRING ?? process.env.AzureWebJobsStorage;
  if (!connection) throw new Error('AZURE_STORAGE_CONNECTION_REQUIRED');
  return new BlobObservationArchive(
    BlobServiceClient.fromConnectionString(connection),
    catalogPath,
    process.env.SPBUS_GTFS_ARCHIVE_PATH,
  );
}
