/** Schedule‑based arrival reference for SPEC‑005 + issue #77. */

import type { RouteStop } from './route.js';

/**
 * Represents a scheduled arrival derived from GTFS frequencies/stop_times.
 * `windowSeconds` is the headway interval; `exactTimes` indicates whether the GTFS
 * file contains exact departure times (true) or frequencies (false).
 */
export interface ScheduledArrival {
  arrivalAt: string; // ISO 8601 UTC
  windowSeconds: number;
  exactTimes: boolean;
}

/**
 * Computes the next scheduled arrival for a stop, given a service day,
 * frequencies, and the current time.
 *
 * This is a provisional implementation: it assumes the stop's sequence and
 * travel time from the trip origin are known. For frequencies without exact_times,
 * we pick the center of the next headway window that overlaps the current time
 * (or the nearest future window). The result is explicitly approximate.
 *
 * Returns null when no defensible schedule exists.
 */
export function scheduledArrival(
  _stop: RouteStop,
  _now: number,
  _frequencies?: ReadonlyArray<
    [startSeconds: number, endSeconds: number, headwaySeconds: number, exactTimes: boolean]
  >,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _travelFromOriginSeconds = 0,
): ScheduledArrival | null {
  // TODO: integrate with pattern snapshot to find tripId, serviceId, stop sequence,
  // travel offsets, and applicable frequencies. For now, we stub.
  return null;
}
