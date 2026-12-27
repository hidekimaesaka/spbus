import type { ObservationRecord } from './archive.js';
import type { RoutePattern, ShapePoint } from '../route-patterns.js';
import {
  trackObservation,
  type TrackerConfig,
  type TrackerResult,
  type TrackerState,
} from './tracker.js';

export interface TrackerReplayEntry {
  receivedAt: string;
  responseId: string;
  eventId: string;
  result: TrackerResult;
}

/** Replays records in archive order, never exposing an observation before receipt. */
export async function replayTracker(
  records: AsyncIterable<{ record: { type: string; receivedAt: string } }>,
  asOf: string,
  pattern: RoutePattern,
  shape: ShapePoint[],
  snapshotHash: string,
  config?: TrackerConfig,
): Promise<TrackerReplayEntry[]> {
  const states = new Map<string, TrackerState>();
  const output: TrackerReplayEntry[] = [];
  for await (const { record } of records) {
    if (record.type !== 'observation' || record.receivedAt > asOf) continue;
    const item = record as ObservationRecord;
    if (item.conflict || item.observation.kind !== 'position' || !item.observation.vehicleId)
      continue;
    const key = `${item.observation.lineId}:${item.observation.vehicleId}`;
    const result = trackObservation(
      item.observation,
      pattern,
      shape,
      snapshotHash,
      states.get(key) ?? null,
      new Date(item.receivedAt),
      config,
    );
    if (result.state && (result.reason === 'accepted' || result.reason === 'new_session'))
      states.set(key, result.state);
    else if (result.reason === 'off_route') states.delete(key);
    output.push({
      receivedAt: item.receivedAt,
      responseId: item.responseId,
      eventId: item.observation.eventId,
      result,
    });
  }
  return output;
}
