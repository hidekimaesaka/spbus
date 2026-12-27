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
