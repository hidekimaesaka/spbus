import { resolve } from 'node:path';
import { app, type InvocationContext, type Timer } from '@azure/functions';
import { SptransClient } from '../sptrans.js';
import { BlobObservationArchive, blobArchiveFromEnvironment } from './blob-archive.js';
import { ObservationCollector, PILOT_CONFIG, inCollectionWindow } from './collector.js';

const localDay = (date: Date) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

let store: BlobObservationArchive | null = null;
function archive(): BlobObservationArchive {
  store ??= blobArchiveFromEnvironment(resolve('data/sptrans-stops.json'));
  return store;
}
function enabled(): boolean {
  return process.env.SPBUS_HISTORY_ENABLED === 'true';
}

app.timer('collectObservations', {
  schedule: '0 * * * * *',
  useMonitor: true,
  runOnStartup: false,
  handler: async (_timer: Timer, context: InvocationContext) => {
    if (!enabled() || !inCollectionWindow(new Date(), PILOT_CONFIG)) return;
    const client = new SptransClient({
      token: process.env.SPTRANS_TOKEN ?? '',
      maxConcurrent: 2,
      maxPerMinute: 10,
      timeoutMs: 8000,
    });
    const store = archive();
    await store.prepare();
    const manifest = await new ObservationCollector(client, store, PILOT_CONFIG).cycle();
    if (manifest)
      context.log({
        event: 'observation_batch',
        batchId: manifest.batchId,
        responses: manifest.responses,
        observations: manifest.observations,
        rejected: manifest.rejected,
        bytes: manifest.bytes,
      });
  },
});

app.timer('exportObservations', {
  // 08:05 UTC is 05:05 in America/Sao_Paulo; the pilot window has closed.
  schedule: '0 5 8 * * *',
  useMonitor: true,
  runOnStartup: false,
  handler: async (_timer: Timer, context: InvocationContext) => {
    if (!enabled()) return;
    const now = new Date();
    const localHour = Number(
      new Intl.DateTimeFormat('en-GB', {
        timeZone: 'America/Sao_Paulo',
        hour: '2-digit',
        hourCycle: 'h23',
      }).format(now),
    );
    if (localHour !== 5) return;
    const yesterday = new Date(now.getTime() - 24 * 60 * 60_000);
    const store = archive();
    await store.prepare();
    const result = await store.exportDay(localDay(yesterday));
    context.log({ event: 'observation_export', day: localDay(yesterday), copied: result.copied });
    const cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60_000);
    const removed = await store.prunePrimary(localDay(cutoff));
    context.log({ event: 'observation_prune', beforeDay: localDay(cutoff), removed });
    const exportCutoff = new Date(now.getTime() - 37 * 24 * 60 * 60_000);
    const exportRemoved = await store.pruneExports(localDay(exportCutoff));
    context.log({
      event: 'observation_export_prune',
      beforeDay: localDay(exportCutoff),
      removed: exportRemoved,
    });
  },
});
