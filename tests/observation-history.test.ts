import { describe, expect, it, vi } from 'vitest';
import { mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import type { BlobServiceClient } from '@azure/storage-blob';
import { ObservationArchive } from '../src/server/eta/archive.js';
import { BlobObservationArchive } from '../src/server/eta/blob-archive.js';
import {
  ObservationCollector,
  PILOT_CONFIG,
  inCollectionWindow,
} from '../src/server/eta/collector.js';
import { parseObservationResponse } from '../src/server/eta/observations.js';

const at = '2026-12-27T12:00:00.000Z';
const position = (longitude = -46.66, captured = '2026-12-27T11:59:45Z') => ({
  hr: '09:00',
  vs: [{ p: 123, a: true, ta: captured, py: -23.6, px: longitude }],
});
const prediction = {
  hr: '09:00',
  ps: [
    { cp: 456, vs: [{ p: 123, t: '09:08', ta: '2026-12-27T11:59:45Z', py: -23.6, px: -46.66 }] },
  ],
};

async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'spbus-history-'));
  const catalogPath = join(root, 'catalog.json');
  await writeFile(
    catalogPath,
    JSON.stringify({
      metadata: { schemaVersion: 4, archiveSha256: 'a'.repeat(64) },
      stops: [],
      routes: [],
    }),
  );
  return { root, catalogPath, cleanup: () => rm(root, { recursive: true, force: true }) };
}
function clock() {
  let ms = Date.parse(at);
  return () => new Date((ms += 1000));
}

describe('TRK-001 / AC-07-01 / TC-07-01 — histórico operacional', () => {
  it('captura apenas campos permitidos, UTC de origem e rejeições', () => {
    const parsed = parseObservationResponse(
      'position',
      '33391',
      { ...position(), token: 'secret', vs: [{ ...position().vs[0], cookie: 'secret' }] },
      at,
    );
    expect(parsed.observations[0]).toMatchObject({
      vehicleId: '123',
      capturedAt: '2026-12-27T11:59:45.000Z',
      quality: 'valid',
    });
    expect(JSON.stringify(parsed)).not.toContain('secret');
    const bad = parseObservationResponse('position', '33391', position(-46.66, 'bad date'), at);
    expect(bad.observations[0]).toMatchObject({
      sourceCapture: 'bad date',
      capturedAt: null,
      quality: 'invalid_capture',
    });
    const eta = parseObservationResponse('prediction', '33391', prediction, at);
    expect(eta.observations[0]).toMatchObject({
      kind: 'official_eta',
      stopId: '456',
      arrivalAt: '2026-12-27T12:08:00.000Z',
    });
    expect(eta.generatedAt).toBe('2026-12-27T12:00:00.000Z');
    const malformed = parseObservationResponse(
      'position',
      '33391',
      { hr: '09:00', vs: ['unexpected'] },
      at,
    );
    expect(malformed).toMatchObject({ rejected: 1, empty: false, observations: [] });
  });

  it('respeita a janela de São Paulo e o intervalo de um minuto', async () => {
    expect(inCollectionWindow(new Date('2026-12-27T07:59:00Z'), PILOT_CONFIG)).toBe(false);
    expect(inCollectionWindow(new Date('2026-12-27T08:00:00Z'), PILOT_CONFIG)).toBe(true);
    expect(inCollectionWindow(new Date('2026-12-28T03:00:00Z'), PILOT_CONFIG)).toBe(false);
    const f = await fixture();
    try {
      const archive = new ObservationArchive(f.root, f.catalogPath);
      await archive.open();
      const get = vi.fn(async (path: string) =>
        path.includes('Posicao') ? position() : prediction,
      );
      let now = Date.parse(at);
      const collector = new ObservationCollector(
        { get },
        archive,
        PILOT_CONFIG,
        () => new Date(now),
      );
      const first = await collector.cycle();
      expect(first).toMatchObject({ responses: 2, observations: 2, rejected: 0 });
      expect(await collector.cycle()).toBeNull();
      now += 60_000;
      expect((await collector.cycle())?.duplicates).toBe(2);
      expect(get).toHaveBeenCalledTimes(4);
      await archive.close();
    } finally {
      await f.cleanup();
    }
  });

  it('preserva respostas vazias, falhas e dados inválidos sem payload sensível', async () => {
    const f = await fixture();
    try {
      const archive = new ObservationArchive(f.root, f.catalogPath);
      await archive.open();
      const get = vi.fn(async (path: string) => {
        if (path.includes('Posicao')) return { hr: '09:00', vs: [] };
        throw new Error('secret upstream response');
      });
      const manifest = await new ObservationCollector(
        { get },
        archive,
        PILOT_CONFIG,
        clock(),
      ).cycle();
      expect(manifest).toMatchObject({ responses: 2, observations: 0 });
      const records = [];
      for await (const entry of archive.replay('2026-12-27T12:01:00Z')) records.push(entry.record);
      expect(records.map((r) => (r.type === 'response' ? r.status : ''))).toEqual([
        'empty',
        'error',
      ]);
      expect(JSON.stringify(records)).not.toContain('secret');
      await archive.close();
    } finally {
      await f.cleanup();
    }
  });

  it('recupera manifesto órfão, mantém idempotência após restart e preserva conflito', async () => {
    const f = await fixture();
    try {
      const interrupted = new ObservationArchive(f.root, f.catalogPath, {
        afterBatchRename: async () => {
          throw new Error('simulated crash');
        },
      });
      await interrupted.open();
      const get = vi.fn(async (path: string) =>
        path.includes('Posicao') ? position() : { hr: '09:00', ps: [] },
      );
      await expect(
        new ObservationCollector({ get }, interrupted, PILOT_CONFIG, clock()).cycle(),
      ).rejects.toThrow('simulated crash');
      await interrupted.close();
      const archive = new ObservationArchive(f.root, f.catalogPath);
      await archive.open();
      expect(await readdir(join(f.root, 'batches'))).toContain('000000000001.manifest.json');
      const same = await new ObservationCollector({ get }, archive, PILOT_CONFIG, clock()).cycle();
      expect(same?.duplicates).toBe(1);
      const changed = await new ObservationCollector(
        {
          get: async (path) =>
            path.includes('Posicao') ? position(-46.67) : { hr: '09:00', ps: [] },
        },
        archive,
        PILOT_CONFIG,
        clock(),
      ).cycle();
      expect(changed?.conflicts).toBe(1);
      const observations = [];
      for await (const entry of archive.replay('2026-12-27T12:01:00Z'))
        if (entry.record.type === 'observation') observations.push(entry.record);
      expect(observations).toHaveLength(2);
      expect(observations[1]?.conflict).toBe(true);
      await archive.close();
    } finally {
      await f.cleanup();
    }
  });

  it('coloca lote finalizado inválido em quarentena e bloqueia reinício silencioso', async () => {
    const f = await fixture();
    try {
      const archive = new ObservationArchive(f.root, f.catalogPath);
      await archive.open();
      await new ObservationCollector(
        { get: async (path) => (path.includes('Posicao') ? position() : { hr: '09:00', ps: [] }) },
        archive,
        PILOT_CONFIG,
        clock(),
      ).cycle();
      await archive.close();
      await writeFile(join(f.root, 'batches', '000000000001.jsonl'), 'corrupt');
      await expect(new ObservationArchive(f.root, f.catalogPath).open()).rejects.toThrow(
        'BATCH_QUARANTINED',
      );
      expect(
        (await readdir(join(f.root, 'quarantine'))).some((name) => name.endsWith('.corrupt')),
      ).toBe(true);
      await expect(new ObservationArchive(f.root, f.catalogPath).open()).rejects.toThrow(
        'ARCHIVE_QUARANTINE_REQUIRES_OPERATOR',
      );
    } finally {
      await f.cleanup();
    }
  });

  it('exporta lote e snapshot restauráveis, e limita replay pelo recebimento', async () => {
    const f = await fixture();
    try {
      const archive = new ObservationArchive(f.root, f.catalogPath);
      await archive.open();
      await new ObservationCollector(
        { get: async (path) => (path.includes('Posicao') ? position() : prediction) },
        archive,
        PILOT_CONFIG,
        clock(),
      ).cycle();
      const before = [];
      for await (const value of archive.replay('2026-12-27T12:00:00Z')) before.push(value);
      expect(before).toHaveLength(0);
      const exported = join(f.root, 'export');
      await archive.exportTo(exported);
      expect(await readdir(join(exported, 'snapshots'))).toHaveLength(1);
      const manifest = JSON.parse(
        await readFile(join(exported, 'batches', '000000000001.manifest.json'), 'utf8'),
      ) as { sha256: string };
      expect(manifest.sha256).toMatch(/^[0-9a-f]{64}$/);
      await archive.close();
      const restored = new ObservationArchive(
        exported,
        join(exported, 'snapshots', (await readdir(join(exported, 'snapshots')))[0]!),
      );
      await restored.open();
      const replayed = [];
      for await (const value of restored.replay('2026-12-27T12:01:00Z')) replayed.push(value);
      expect(replayed).toHaveLength(4);
      await restored.close();
    } finally {
      await f.cleanup();
    }
  });

  it('preserva geometria versionada no arquivo local e na restauração', async () => {
    const f = await fixture();
    try {
      const sourceSha = 'a'.repeat(64);
      const name = `sptrans-patterns-${sourceSha}.json.gz`;
      await writeFile(join(f.root, name), 'geometry fixture');
      await writeFile(
        f.catalogPath,
        JSON.stringify({
          metadata: { schemaVersion: 5, archiveSha256: sourceSha, patternsFile: name },
          stops: [],
          routes: [],
        }),
      );
      const archive = new ObservationArchive(join(f.root, 'history'), f.catalogPath);
      await archive.open();
      const exported = join(f.root, 'export');
      await archive.exportTo(exported);
      expect(await readFile(join(exported, 'snapshots', name), 'utf8')).toBe('geometry fixture');
      await archive.close();
      await writeFile(join(f.root, name), 'different geometry');
      await expect(
        new ObservationArchive(join(f.root, 'history'), f.catalogPath).open(),
      ).rejects.toThrow('PATTERN_SNAPSHOT_INTEGRITY_FAILURE');
    } finally {
      await f.cleanup();
    }
  });

  it('arquiva em Blob com criação condicional, recupera órfão e exporta antes da retenção', async () => {
    const f = await fixture();
    try {
      const source = Buffer.from('synthetic gtfs fixture');
      const sourceSha = createHash('sha256').update(source).digest('hex');
      const patternName = `sptrans-patterns-${sourceSha}.json.gz`;
      await writeFile(join(f.root, patternName), 'geometry fixture');
      const gtfsPath = join(f.root, 'source.zip');
      await writeFile(gtfsPath, source);
      await writeFile(
        f.catalogPath,
        JSON.stringify({
          metadata: { schemaVersion: 5, archiveSha256: sourceSha, patternsFile: patternName },
          stops: [],
          routes: [],
        }),
      );
      const containers = new Map<
        string,
        Map<string, { data: Buffer; metadata?: Record<string, string> }>
      >();
      let failManifest = true;
      const service = {
        getContainerClient(container: string) {
          const blobs = containers.get(container) ?? new Map();
          containers.set(container, blobs);
          return {
            createIfNotExists: async () => undefined,
            getBlockBlobClient(name: string) {
              return {
                exists: async () => blobs.has(name),
                upload: async (
                  data: string | Buffer,
                  _length: number,
                  options?: {
                    conditions?: { ifNoneMatch?: string };
                    metadata?: Record<string, string>;
                  },
                ) => {
                  if (failManifest && name.endsWith('.manifest.json')) {
                    failManifest = false;
                    throw new Error('simulated manifest failure');
                  }
                  if (options?.conditions?.ifNoneMatch && blobs.has(name))
                    throw { statusCode: 412 };
                  blobs.set(name, { data: Buffer.from(data), metadata: options?.metadata });
                },
                downloadToBuffer: async () => {
                  const blob = blobs.get(name);
                  if (!blob) throw new Error('missing blob');
                  return blob.data;
                },
                getProperties: async () => ({ metadata: blobs.get(name)?.metadata }),
                deleteIfExists: async () => {
                  blobs.delete(name);
                },
              };
            },
            async *listBlobsFlat(options: { prefix: string }) {
              for (const name of [...blobs.keys()]
                .filter((key) => key.startsWith(options.prefix))
                .sort())
                yield { name };
            },
          };
        },
      } as unknown as BlobServiceClient;
      const first = new BlobObservationArchive(service, f.catalogPath, gtfsPath);
      await first.prepare();
      const client = {
        get: async (path: string) =>
          path.includes('Posicao') ? position() : { hr: '09:00', ps: [] },
      };
      await expect(
        new ObservationCollector(client, first, PILOT_CONFIG, clock()).cycle(),
      ).rejects.toThrow('simulated manifest failure');
      const recovered = new BlobObservationArchive(service, f.catalogPath);
      await recovered.prepare();
      await expect(recovered.prunePrimary('2026-12-28')).rejects.toThrow(
        'EXPORT_REQUIRED_BEFORE_PRUNE',
      );
      const manifest = await new ObservationCollector(
        client,
        recovered,
        PILOT_CONFIG,
        clock(),
      ).cycle();
      expect(manifest).toMatchObject({ observations: 1, responses: 2 });
      const primary = containers.get('eta-observations')!;
      const batchName = [...primary.keys()].find((name) => name.endsWith('.jsonl'))!;
      const originalBatch = primary.get(batchName)!;
      primary.set(batchName, { data: Buffer.from('corrupt') });
      await expect(
        new ObservationCollector(client, recovered, PILOT_CONFIG, clock()).cycle(),
      ).rejects.toThrow('BLOB_BATCH_INTEGRITY_FAILURE');
      primary.set(batchName, originalBatch);
      let late = Date.parse('2026-12-28T02:58:58Z');
      await new ObservationCollector(
        client,
        recovered,
        PILOT_CONFIG,
        () => new Date((late += 1000)),
      ).cycle();
      const replay = [];
      for await (const event of recovered.replay('2026-12-27T12:01:00Z')) replay.push(event);
      expect(replay).toHaveLength(3);
      expect(await recovered.summarizeDay('2026-12-27')).toMatchObject({
        plannedCycles: 1140,
        collectedCycles: 2,
        missingCycles: 1138,
        responses: 4,
        uniqueObservations: 1,
        duplicates: 1,
        gpsAgeP90Seconds: 18,
      });
      expect(await recovered.exportDay('2026-12-27')).toMatchObject({ copied: 7 });
      expect(await recovered.exportDay('2026-12-27')).toMatchObject({ copied: 7 });
      let delayed = Date.parse('2026-12-27T12:02:00Z');
      await new ObservationCollector(
        client,
        recovered,
        PILOT_CONFIG,
        () => new Date((delayed += 1000)),
      ).cycle();
      expect(await recovered.exportDay('2026-12-27')).toMatchObject({ copied: 9 });
      const exports = containers.get('eta-exports')!;
      expect(exports.get(`snapshots/${patternName}`)?.data.toString()).toBe('geometry fixture');
      const exportedBatch = exports.get(batchName)!;
      exports.set(batchName, { data: Buffer.from('corrupt') });
      await expect(recovered.prunePrimary('2026-12-28')).rejects.toThrow(
        'EXPORT_INTEGRITY_BEFORE_PRUNE',
      );
      exports.set(batchName, exportedBatch);
      await expect(recovered.pruneExports('2026-12-28')).rejects.toThrow(
        'PRIMARY_BATCH_REQUIRES_PRUNE_FIRST',
      );
      expect(await recovered.prunePrimary('2026-12-28')).toBe(6);
      const fromExport = [];
      for await (const event of recovered.replay('2026-12-28T03:01:00Z', 'exports'))
        fromExport.push(event);
      expect(fromExport).toHaveLength(7);
      expect(containers.get('eta-exports')?.has('exports/2026-12-27.json')).toBe(true);
      expect(containers.get('eta-observations')?.has('gtfs/' + sourceSha + '.zip')).toBe(true);
      expect(await recovered.pruneExports('2026-12-28')).toBe(6);
      expect(containers.get('eta-exports')?.has('exports/2026-12-27.json')).toBe(false);
      expect(containers.get('eta-exports')?.has('gtfs/' + sourceSha + '.zip')).toBe(true);
    } finally {
      await f.cleanup();
    }
  });
});
