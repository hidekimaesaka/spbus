import type { Arrival, Stop, StopPrediction, PredictionsResponse } from '../shared/contracts.js';

export interface RouteArrival extends Arrival {
  estimated?: boolean;
  estimateMethod?: 'schedule' | 'fixed';
  referenceAt?: string;
  /** When true, arrival is proven to have recent GPS position linked to vehicle and sense. */
  tracking?: {
    gpsAssociation: true;
    /** Timestamp of the GPS position that confirms this arrival. */
    positionCapturedAt: string;
  };
}

export interface RouteStop extends Stop {
  arrivals: RouteArrival[];
}

export function mergeStops(
  stops: Stop[],
  predictions: StopPrediction[],
  sequence?: string[],
): RouteStop[] {
  const map = new Map<string, RouteStop>();
  for (const stop of stops) map.set(stop.id, { ...stop, arrivals: [] });
  for (const prediction of predictions) {
    const existing = map.get(prediction.stopId);
    if (existing) {
      map.set(existing.id, {
        ...existing,
        name: existing.name === `Parada ${existing.id}` ? prediction.name : existing.name,
        address: existing.address ?? prediction.address ?? null,
        latitude: existing.latitude ?? prediction.latitude,
        longitude: existing.longitude ?? prediction.longitude,
        arrivals: mergeArrivals(existing.arrivals, prediction.arrivals),
      });
    } else {
      map.set(prediction.stopId, {
        id: prediction.stopId,
        name: prediction.name,
        address: prediction.address ?? null,
        latitude: prediction.latitude,
        longitude: prediction.longitude,
        arrivals: mergeArrivals([], prediction.arrivals),
      });
    }
  }
  const positions = new Map<string, number>();
  sequence?.forEach((id, index) => {
    if (!positions.has(id)) positions.set(id, index);
  });
  return [...map.values()].sort(
    (a, b) =>
      (positions.get(a.id) ?? Infinity) - (positions.get(b.id) ?? Infinity) ||
      a.name.localeCompare(b.name, 'pt-BR') ||
      a.id.localeCompare(b.id),
  );
}

function mergeArrivals(first: Arrival[], second: Arrival[]) {
  const map = new Map<string, Arrival>();
  for (const arrival of [...first, ...second]) {
    const existing = map.get(arrival.vehicleId);
    if (!existing || arrival.arrivalAt < existing.arrivalAt) map.set(arrival.vehicleId, arrival);
  }
  return [...map.values()].sort((a, b) => a.arrivalAt.localeCompare(b.arrivalAt));
}

export function nextArrival<T extends Arrival>(arrivals: T[], now: number): T | undefined {
  return arrivals
    .filter(
      (arrival) =>
        Number.isFinite(Date.parse(arrival.arrivalAt)) && Date.parse(arrival.arrivalAt) >= now,
    )
    .sort((a, b) => a.arrivalAt.localeCompare(b.arrivalAt))[0];
}

// Calculated arrivals stay in browser memory and retain the age of their reference.
export function estimateArrivals(
  stops: RouteStop[],
  sequence: string[] | undefined,
  reference: PredictionsResponse | null,
  now: number,
  travelSeconds?: number[],
): RouteStop[] {
  const generated = Date.parse(reference?.generatedAt ?? '');
  if (
    !sequence?.length ||
    !Number.isFinite(generated) ||
    now - generated >= 300_000 ||
    generated > now + 60_000
  )
    return stops;
  // Closing occurrence of a loop represents the same stop. Do not infer another lap.
  const path = sequence[0] === sequence.at(-1) ? sequence.slice(0, -1) : sequence;
  if (new Set(path).size !== path.length) return stops;
  const timed =
    travelSeconds?.length === sequence.length &&
    travelSeconds[0] === 0 &&
    travelSeconds.every(
      (value, index) =>
        Number.isFinite(value) && value >= 0 && (index === 0 || value > travelSeconds[index - 1]!),
    );
  const repeated = new Set(sequence.filter((id, index) => sequence.indexOf(id) !== index));
  const positions = new Map(path.map((id, index) => [id, index]));
  const anchors = (reference?.predictions ?? []).flatMap((prediction) => {
    const position = positions.get(prediction.stopId);
    if (position === undefined || repeated.has(prediction.stopId)) return [];
    return prediction.arrivals.flatMap((arrival) => {
      const time = Date.parse(arrival.arrivalAt);
      return Number.isFinite(time) && time >= generated && time - generated <= 180 * 60_000
        ? [{ ...arrival, time, position }]
        : [];
    });
  });
  return stops.map((stop) => {
    if (nextArrival(stop.arrivals, now)) return stop;
    const position = positions.get(stop.id);
    if (position === undefined || repeated.has(stop.id)) return stop;
    const byVehicle = new Map<string, RouteArrival>();
    const seen = new Set<string>();
    const nearestAnchors = [...anchors].sort(
      (a, b) => Math.abs(position - a.position) - Math.abs(position - b.position),
    );
    for (const anchor of nearestAnchors) {
      if (seen.has(anchor.vehicleId)) continue;
      seen.add(anchor.vehicleId);
      const offset = timed
        ? (travelSeconds![position]! - travelSeconds![anchor.position]!) * 1000
        : (position - anchor.position) * 60_000;
      const time = anchor.time + offset;
      if (time < now || time - generated > 180 * 60_000) continue;
      byVehicle.set(anchor.vehicleId, {
        vehicleId: anchor.vehicleId,
        arrivalAt: new Date(time).toISOString(),
        estimated: true,
        estimateMethod: timed ? 'schedule' : 'fixed',
        referenceAt: reference!.generatedAt!,
      });
    }
    return byVehicle.size
      ? {
          ...stop,
          arrivals: [...byVehicle.values()].sort((a, b) => a.arrivalAt.localeCompare(b.arrivalAt)),
        }
      : stop;
  });
}
