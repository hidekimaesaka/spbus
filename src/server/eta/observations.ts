import { createHash } from 'node:crypto';
import { arrivalTime, referenceTime } from '../../shared/time.js';

export const OBSERVATION_SCHEMA = 1;
export const COLLECTOR_VERSION = 'trk-001.1';
export type Operation = 'position' | 'prediction';
export type Quality =
  'valid' | 'invalid_id' | 'invalid_capture' | 'invalid_coordinate' | 'invalid_arrival';

export interface Observation {
  kind: 'position' | 'official_eta';
  lineId: string;
  vehicleId: string | null;
  capturedAt: string | null;
  sourceCapture: string | null;
  sourceLatitude: number | null;
  sourceLongitude: number | null;
  latitude: number | null;
  longitude: number | null;
  accessible: boolean | null;
  stopId?: string | null;
  sourceArrival?: string | null;
  arrivalAt?: string | null;
  quality: Quality;
  eventId: string;
  conflictKey: string | null;
}

export interface ParsedResponse {
  generatedAt: string | null;
  sourceGeneration: string | null;
  observations: Observation[];
  rejected: number;
  empty: boolean;
}

function object(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
function sourceText(value: unknown): string | null {
  return typeof value === 'string' ? value.slice(0, 80) : null;
}
function id(value: unknown): string | null {
  if (typeof value !== 'number' && typeof value !== 'string') return null;
  const raw = String(value);
  return /^\d{1,15}$/.test(raw) && Number(raw) > 0 ? String(BigInt(raw)) : null;
}
function coordinate(value: unknown, max: number): number | null {
  return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= max
    ? value
    : null;
}
function capture(value: unknown): string | null {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(value)
  )
    return null;
  const time = Date.parse(value);
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}
function hash(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

export function parseObservationResponse(
  operation: Operation,
  lineId: string,
  data: unknown,
  receivedAt: string,
): ParsedResponse {
  const response = object(data);
  const rows = operation === 'position' ? response?.vs : response?.ps;
  if (!response || !Array.isArray(rows)) throw new Error('INVALID_UPSTREAM_SHAPE');
  const sourceGeneration = sourceText(response.hr);
  const reference = referenceTime(response.hr, new Date(receivedAt));
  const observations: Observation[] = [];
  let skippedRows = 0;
  const add = (item: Record<string, unknown>, stopId?: string | null) => {
    const vehicleId = id(item.p);
    const sourceCapture = sourceText(item.ta);
    const capturedAt = capture(item.ta);
    const latitude = coordinate(item.py, 90);
    const longitude = coordinate(item.px, 180);
    const sourceLatitude = typeof item.py === 'number' && Number.isFinite(item.py) ? item.py : null;
    const sourceLongitude =
      typeof item.px === 'number' && Number.isFinite(item.px) ? item.px : null;
    const accessible = typeof item.a === 'boolean' ? item.a : null;
    const sourceArrival = stopId === undefined ? undefined : sourceText(item.t);
    const arrivalAt =
      stopId === undefined ? undefined : reference ? arrivalTime(item.t, reference) : null;
    const quality: Quality =
      !vehicleId || (stopId !== undefined && !stopId)
        ? 'invalid_id'
        : !capturedAt
          ? 'invalid_capture'
          : latitude === null || longitude === null
            ? 'invalid_coordinate'
            : stopId !== undefined && !arrivalAt
              ? 'invalid_arrival'
              : 'valid';
    const core = {
      kind: stopId === undefined ? ('position' as const) : ('official_eta' as const),
      lineId,
      vehicleId,
      capturedAt,
      sourceCapture,
      sourceLatitude,
      sourceLongitude,
      latitude,
      longitude,
      accessible,
      ...(stopId !== undefined ? { stopId, sourceArrival, arrivalAt: arrivalAt ?? null } : {}),
      quality,
    };
    observations.push({
      ...core,
      eventId: hash(core),
      conflictKey:
        vehicleId && capturedAt
          ? `${core.kind}|${lineId}|${vehicleId}|${capturedAt}|${stopId ?? ''}`
          : null,
    });
  };
  if (operation === 'position') {
    for (const row of rows) {
      const item = object(row);
      if (item) add(item);
      else skippedRows++;
    }
  } else {
    for (const row of rows) {
      const stop = object(row);
      if (!stop || !Array.isArray(stop.vs)) {
        skippedRows++;
        continue;
      }
      const stopId = id(stop.cp);
      for (const rowVehicle of stop.vs) {
        const vehicle = object(rowVehicle);
        if (vehicle) add(vehicle, stopId);
        else skippedRows++;
      }
    }
  }
  return {
    generatedAt: reference?.toISOString() ?? null,
    sourceGeneration,
    observations,
    rejected: skippedRows + observations.filter((value) => value.quality !== 'valid').length,
    empty: observations.length === 0 && skippedRows === 0,
  };
}
