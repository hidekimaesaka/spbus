import type { RoutePattern, ShapePoint, StopOccurrence } from '../route-patterns.js';
import type { Observation } from './observations.js';

export interface TrackerConfig {
  corridorMeters: number;
  ambiguityMeters: number;
  ambiguityProgressMeters: number;
  maxSpeedMetersPerSecond: number;
  maxGapSeconds: number;
  velocityTimeConstantSeconds: number;
  minimumPassageMeters: number;
}

export const DEFAULT_TRACKER_CONFIG: TrackerConfig = {
  corridorMeters: 80,
  ambiguityMeters: 8,
  ambiguityProgressMeters: 100,
  maxSpeedMetersPerSecond: 30,
  maxGapSeconds: 180,
  velocityTimeConstantSeconds: 90,
  minimumPassageMeters: 10,
};

export type TrackerReason =
  | 'invalid_observation'
  | 'future_capture'
  | 'duplicate'
  | 'out_of_order'
  | 'stale_capture'
  | 'off_route'
  | 'ambiguous'
  | 'implausible_jump'
  | 'backward_jump'
  | 'new_session'
  | 'accepted';

export interface TrackerState {
  vehicleId: string;
  lineId: string;
  patternId: string;
  snapshotHash: string;
  journeySessionId: string;
  capturedAt: string;
  eventId: string;
  progressMeters: number;
  speedMetersPerSecond: number;
  status: 'initializing' | 'moving' | 'stopped';
}

export interface InferredPassage {
  kind: 'inferred';
  patternId: string;
  journeySessionId: string;
  stopSequence: number;
  stopId: string;
  estimatedAt: string;
  intervalStart: string;
  intervalEnd: string;
  evidenceEventIds: [string, string];
  quality: 'bounded_by_gps';
}

export interface TrackerResult {
  state: TrackerState | null;
  reason: TrackerReason;
  passages: InferredPassage[];
}

interface Candidate {
  meters: number;
  lateralMeters: number;
  segment: number;
}

export function projectCandidates(
  latitude: number,
  longitude: number,
  shape: ShapePoint[],
  corridorMeters: number,
): Candidate[] {
  const scaleX = 111_320 * Math.cos((latitude * Math.PI) / 180);
  const scaleY = 111_320;
  const candidates: Candidate[] = [];
  for (let index = 1; index < shape.length; index++) {
    const a = shape[index - 1]!;
    const b = shape[index]!;
    const dx = (b[1] - a[1]) * scaleX;
    const dy = (b[0] - a[0]) * scaleY;
    const lengthSquared = dx * dx + dy * dy;
    if (lengthSquared < 0.0001 || b[2] <= a[2]) continue;
    const ax = (a[1] - longitude) * scaleX;
    const ay = (a[0] - latitude) * scaleY;
    const fraction = Math.max(0, Math.min(1, -(ax * dx + ay * dy) / lengthSquared));
    const lateralMeters = Math.hypot(ax + fraction * dx, ay + fraction * dy);
    if (lateralMeters <= corridorMeters)
      candidates.push({ meters: a[2] + fraction * (b[2] - a[2]), lateralMeters, segment: index });
  }
  return candidates.sort(
    (a, b) => a.lateralMeters - b.lateralMeters || a.meters - b.meters || a.segment - b.segment,
  );
}

function passage(
  previous: TrackerState,
  current: TrackerState,
  occurrence: StopOccurrence,
  config: TrackerConfig,
): InferredPassage | null {
  const meters = occurrence[5];
  const traveled = current.progressMeters - previous.progressMeters;
  if (
    meters === null ||
    traveled < config.minimumPassageMeters ||
    meters <= previous.progressMeters ||
    meters > current.progressMeters
  )
    return null;
  const fraction = (meters - previous.progressMeters) / traveled;
  const estimated =
    Date.parse(previous.capturedAt) +
    fraction * (Date.parse(current.capturedAt) - Date.parse(previous.capturedAt));
  return {
    kind: 'inferred',
    patternId: current.patternId,
    journeySessionId: current.journeySessionId,
    stopSequence: occurrence[0],
    stopId: occurrence[1],
    estimatedAt: new Date(estimated).toISOString(),
    intervalStart: previous.capturedAt,
    intervalEnd: current.capturedAt,
    evidenceEventIds: [previous.eventId, current.eventId],
    quality: 'bounded_by_gps',
  };
}

export function trackObservation(
  observation: Observation,
  pattern: RoutePattern,
  shape: ShapePoint[],
  snapshotHash: string,
  previous: TrackerState | null,
  now: Date,
  config: TrackerConfig = DEFAULT_TRACKER_CONFIG,
): TrackerResult {
  const reject = (reason: TrackerReason): TrackerResult => ({
    state: previous,
    reason,
    passages: [],
  });
  if (
    observation.kind !== 'position' ||
    observation.quality !== 'valid' ||
    !observation.vehicleId ||
    !observation.capturedAt ||
    observation.latitude === null ||
    observation.longitude === null ||
    !Number.isFinite(observation.latitude) ||
    !Number.isFinite(observation.longitude) ||
    Math.abs(observation.latitude) > 90 ||
    Math.abs(observation.longitude) > 180
  )
    return reject('invalid_observation');
  const captured = Date.parse(observation.capturedAt);
  if (!Number.isFinite(captured) || captured > now.getTime()) return reject('future_capture');
  if (now.getTime() - captured > config.maxGapSeconds * 1000) return reject('stale_capture');
  const sameSession =
    previous &&
    previous.vehicleId === observation.vehicleId &&
    previous.lineId === observation.lineId &&
    previous.patternId === pattern.patternId &&
    previous.snapshotHash === snapshotHash;
  if (sameSession && previous) {
    if (previous.eventId === observation.eventId) return reject('duplicate');
    if (captured <= Date.parse(previous.capturedAt)) return reject('out_of_order');
  }
  const elapsed = sameSession && previous ? (captured - Date.parse(previous.capturedAt)) / 1000 : 0;
  const reset = !sameSession || elapsed > config.maxGapSeconds;
  const candidates = projectCandidates(
    observation.latitude,
    observation.longitude,
    shape,
    config.corridorMeters,
  );
  // An actual off-route fix breaks continuity: never infer a stop passage across a garage detour.
  if (!candidates.length) return { state: null, reason: 'off_route', passages: [] };
  const plausible = reset
    ? candidates
    : candidates.filter((candidate) => {
        const delta = candidate.meters - previous!.progressMeters;
        return (
          delta >= -config.ambiguityProgressMeters &&
          delta <= config.maxSpeedMetersPerSecond * elapsed
        );
      });
  if (!plausible.length) return reject('implausible_jump');
  const ranked = plausible
    .map((candidate) => ({
      ...candidate,
      score:
        candidate.lateralMeters +
        (reset
          ? 0
          : Math.abs(
              candidate.meters -
                previous!.progressMeters -
                previous!.speedMetersPerSecond * elapsed,
            ) * 0.05),
    }))
    .sort((a, b) => a.score - b.score || a.meters - b.meters || a.segment - b.segment);
  const best = ranked[0]!;
  if (
    ranked.some(
      (candidate) =>
        candidate !== best &&
        candidate.score - best.score <= config.ambiguityMeters &&
        Math.abs(candidate.meters - best.meters) > config.ambiguityProgressMeters,
    )
  )
    return reject('ambiguous');
  if (!reset && best.meters < previous!.progressMeters - config.minimumPassageMeters)
    return reject('backward_jump');
  const progressMeters =
    Math.round(Math.max(best.meters, reset ? 0 : previous!.progressMeters) * 10) / 10;
  const rawSpeed = reset ? 0 : Math.max(0, (progressMeters - previous!.progressMeters) / elapsed);
  const alpha = reset ? 1 : 1 - Math.exp(-elapsed / config.velocityTimeConstantSeconds);
  const speedMetersPerSecond = reset
    ? 0
    : Math.round((alpha * rawSpeed + (1 - alpha) * previous!.speedMetersPerSecond) * 100) / 100;
  const state: TrackerState = {
    vehicleId: observation.vehicleId,
    lineId: observation.lineId,
    patternId: pattern.patternId,
    snapshotHash,
    journeySessionId: reset
      ? `${observation.vehicleId}:${observation.eventId.slice(0, 16)}`
      : previous!.journeySessionId,
    capturedAt: observation.capturedAt,
    eventId: observation.eventId,
    progressMeters,
    speedMetersPerSecond,
    status: reset ? 'initializing' : rawSpeed === 0 ? 'stopped' : 'moving',
  };
  return {
    state,
    reason: reset ? 'new_session' : 'accepted',
    passages: reset
      ? []
      : pattern.occurrences.flatMap((item) => {
          const result = passage(previous!, state, item, config);
          return result ? [result] : [];
        }),
  };
}
