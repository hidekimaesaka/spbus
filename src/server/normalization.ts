import type {
  Arrival,
  Line,
  Stop,
  StopPrediction,
  PredictionsResponse,
} from '../shared/contracts.js';
import { arrivalTime, referenceTime } from '../shared/time.js';
import { invalidUpstream } from './errors.js';

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
function text(value: unknown): string {
  return typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : '';
}
function id(value: unknown): string | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const normalized = String(value);
  return /^\d+$/.test(normalized) &&
    Number.isSafeInteger(Number(normalized)) &&
    Number(normalized) > 0
    ? String(Number(normalized))
    : null;
}
function coordinate(value: unknown, max: number): number | null {
  return typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= max
    ? value
    : null;
}
const compact = (value: string) => value.toUpperCase().replaceAll('-', '');

export function normalizeLines(data: unknown, query: string): Line[] {
  if (!Array.isArray(data)) throw invalidUpstream();
  const lines = new Map<string, Line>();
  let valid = 0;
  for (const item of data) {
    const row = record(item);
    if (!row) continue;
    const lineId = id(row.cl);
    const prefix = text(row.lt).toUpperCase();
    const suffix = id(row.tl);
    const direction = Number(row.sl);
    const destination = text(direction === 1 ? row.tp : row.ts);
    if (
      !lineId ||
      !prefix ||
      !suffix ||
      !destination ||
      (direction !== 1 && direction !== 2) ||
      typeof row.lc !== 'boolean'
    )
      continue;
    valid++;
    const code = `${prefix}-${suffix.padStart(2, '0')}`;
    if (!compact(code).includes(compact(query))) continue;
    lines.set(lineId, { id: lineId, code, direction, destination, circular: row.lc });
  }
  if (data.length && !valid) throw invalidUpstream();
  const rank = (line: Line) =>
    compact(line.code) === compact(query)
      ? 0
      : compact(line.code).startsWith(compact(query))
        ? 1
        : 2;
  return [...lines.values()].sort(
    (a, b) =>
      rank(a) - rank(b) ||
      a.code.localeCompare(b.code) ||
      a.destination.localeCompare(b.destination, 'pt-BR') ||
      a.id.localeCompare(b.id),
  );
}

export function normalizeStops(data: unknown): Stop[] {
  if (!Array.isArray(data)) throw invalidUpstream();
  const stops = new Map<string, Stop>();
  for (const item of data) {
    const row = record(item);
    const stopId = id(row?.cp);
    if (!row || !stopId) continue;
    stops.set(stopId, {
      id: stopId,
      name: text(row.np) || `Parada ${stopId}`,
      address: text(row.ed) || null,
      latitude: coordinate(row.py, 90),
      longitude: coordinate(row.px, 180),
    });
  }
  if (data.length && !stops.size) throw invalidUpstream();
  return [...stops.values()];
}

export function normalizePredictions(data: unknown, fetchedAt: Date): PredictionsResponse {
  const response = record(data);
  if (!response || !Array.isArray(response.ps)) throw invalidUpstream();
  const reference = referenceTime(response.hr, fetchedAt);
  const predictions = new Map<string, StopPrediction>();
  for (const item of response.ps) {
    const row = record(item);
    const stopId = id(row?.cp);
    if (!row || !stopId || !Array.isArray(row.vs)) continue;
    const arrivals = new Map<string, Arrival>();
    if (reference) {
      for (const item of row.vs) {
        const vehicle = record(item);
        const vehicleId = id(vehicle?.p);
        const arrivalAt = arrivalTime(vehicle?.t, reference);
        if (!vehicleId || !arrivalAt) continue;
        const rawCapture = vehicle?.ta;
        const captured =
          typeof rawCapture === 'string' &&
          /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/.test(rawCapture)
            ? Date.parse(rawCapture)
            : NaN;
        const age = fetchedAt.getTime() - captured;
        const hasPosition =
          coordinate(vehicle?.py, 90) !== null &&
          coordinate(vehicle?.px, 180) !== null &&
          !(vehicle?.py === 0 && vehicle?.px === 0);
        const tracking =
          hasPosition && age >= 0 && age < 90_000
            ? {
                gpsAssociation: true as const,
                positionCapturedAt: new Date(captured).toISOString(),
              }
            : undefined;
        const existing = arrivals.get(vehicleId);
        if (!existing || arrivalAt < existing.arrivalAt)
          arrivals.set(vehicleId, { vehicleId, arrivalAt, ...(tracking ? { tracking } : {}) });
      }
    }
    const prior = predictions.get(stopId);
    if (prior) {
      for (const arrival of prior.arrivals) {
        const candidate = arrivals.get(arrival.vehicleId);
        if (!candidate || arrival.arrivalAt < candidate.arrivalAt)
          arrivals.set(arrival.vehicleId, arrival);
      }
    }
    predictions.set(stopId, {
      stopId,
      name: text(row.np) || prior?.name || `Parada ${stopId}`,
      latitude: coordinate(row.py, 90) ?? prior?.latitude ?? null,
      longitude: coordinate(row.px, 180) ?? prior?.longitude ?? null,
      arrivals: [...arrivals.values()].sort((a, b) => a.arrivalAt.localeCompare(b.arrivalAt)),
    });
  }
  if (response.ps.length && !predictions.size) throw invalidUpstream();
  return {
    generatedAt: reference?.toISOString() ?? null,
    fetchedAt: fetchedAt.toISOString(),
    stale: !reference || fetchedAt.getTime() - reference.getTime() > 90_000,
    predictions: [...predictions.values()],
  };
}
