export interface Line {
  id: string;
  code: string;
  direction: 1 | 2;
  destination: string;
  circular: boolean;
}

export interface Stop {
  id: string;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
}

export interface Arrival {
  vehicleId: string;
  arrivalAt: string;
  tracking?: { gpsAssociation: true; positionCapturedAt: string };
}

export interface StopPrediction {
  stopId: string;
  name: string;
  address?: string | null;
  latitude: number | null;
  longitude: number | null;
  arrivals: Arrival[];
}

export interface LinesResponse {
  lines: Line[];
}
export interface ScheduleTrip {
  service: [boolean, boolean, boolean, boolean, boolean, boolean, boolean, string, string];
  frequencies: [number, number, number, boolean][];
  stops: Record<string, number>;
  exceptions: [string, 1 | 2][];
}
export interface StopsResponse {
  stops: Stop[];
  schedules?: ScheduleTrip[];
  coverage: 'monitored' | 'scheduled';
  circular?: boolean;
  order: 'unknown' | 'itinerary';
  sequence?: string[];
  travelSeconds?: number[];
}
export interface PredictionsResponse {
  generatedAt: string | null;
  fetchedAt: string;
  stale: boolean;
  predictions: StopPrediction[];
}
export interface ApiErrorResponse {
  error: { code: string; message: string };
}

export type PredictionFeedbackReason = 'early' | 'late' | 'not_arrived';

export interface PredictionFeedbackContext {
  lineId: string;
  lineCode: string;
  direction: 1 | 2;
  stopId: string;
  vehicleId: string;
  predictedAt: string;
  predictionGeneratedAt: string;
  predictionFetchedAt: string;
  source: 'sptrans';
}

export interface PredictionFeedbackSubmission {
  id: string;
  outcome: 'yes' | 'no';
  reason?: PredictionFeedbackReason;
  context: PredictionFeedbackContext;
}

export interface PredictionFeedbackRecord extends PredictionFeedbackSubmission {
  respondedAt: string;
}

const feedbackReasons = new Set<PredictionFeedbackReason>(['early', 'late', 'not_arrived']);
const opaqueFeedbackId = /^[a-zA-Z0-9._:-]{1,64}$/;
const feedbackUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function plainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function onlyKeys(value: Record<string, unknown>, allowed: string[]) {
  return Object.keys(value).every((key) => allowed.includes(key));
}

function isoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T/.test(value)) return false;
  const time = Date.parse(value);
  return Number.isFinite(time) && new Date(time).toISOString() === value;
}

export function isPredictionFeedbackSubmission(
  value: unknown,
): value is PredictionFeedbackSubmission {
  if (!plainRecord(value) || !onlyKeys(value, ['id', 'outcome', 'reason', 'context'])) return false;
  if (
    typeof value.id !== 'string' ||
    !feedbackUuid.test(value.id) ||
    (value.outcome !== 'yes' && value.outcome !== 'no')
  )
    return false;
  if (
    value.outcome === 'yes'
      ? value.reason !== undefined
      : typeof value.reason !== 'string' ||
        !feedbackReasons.has(value.reason as PredictionFeedbackReason)
  )
    return false;

  const context = value.context;
  if (
    !plainRecord(context) ||
    !onlyKeys(context, [
      'lineId',
      'lineCode',
      'direction',
      'stopId',
      'vehicleId',
      'predictedAt',
      'predictionGeneratedAt',
      'predictionFetchedAt',
      'source',
    ])
  )
    return false;
  return (
    typeof context.lineId === 'string' &&
    /^\d{1,10}$/.test(context.lineId) &&
    Number(context.lineId) > 0 &&
    typeof context.lineCode === 'string' &&
    /^[A-Z0-9][A-Z0-9-]{1,31}$/.test(context.lineCode) &&
    (context.direction === 1 || context.direction === 2) &&
    typeof context.stopId === 'string' &&
    opaqueFeedbackId.test(context.stopId) &&
    typeof context.vehicleId === 'string' &&
    opaqueFeedbackId.test(context.vehicleId) &&
    isoTimestamp(context.predictedAt) &&
    isoTimestamp(context.predictionGeneratedAt) &&
    isoTimestamp(context.predictionFetchedAt) &&
    context.source === 'sptrans'
  );
}

export function isLine(value: unknown): value is Line {
  if (typeof value !== 'object' || value === null) return false;
  const line = value as Record<string, unknown>;
  return (
    typeof line.id === 'string' &&
    /^\d+$/.test(line.id) &&
    typeof line.code === 'string' &&
    line.code.trim().length > 0 &&
    (line.direction === 1 || line.direction === 2) &&
    typeof line.destination === 'string' &&
    line.destination.trim().length > 0 &&
    typeof line.circular === 'boolean'
  );
}

export function normalizeQuery(value: string) {
  return value.trim().toUpperCase();
}

export function validQuery(value: string) {
  return /^[A-Z0-9-]{2,32}$/.test(value) && /[A-Z0-9]/.test(value);
}
