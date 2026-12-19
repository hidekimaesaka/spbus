import type { Arrival, Stop, StopPrediction } from '../shared/contracts.js';

export interface RouteStop extends Stop {
  arrivals: Arrival[];
}

export function mergeStops(stops: Stop[], predictions: StopPrediction[]): RouteStop[] {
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
  return [...map.values()].sort(
    (a, b) => a.name.localeCompare(b.name, 'pt-BR') || a.id.localeCompare(b.id),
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

export function nextArrival(arrivals: Arrival[], now: number): Arrival | undefined {
  return arrivals
    .filter(
      (arrival) =>
        Number.isFinite(Date.parse(arrival.arrivalAt)) && Date.parse(arrival.arrivalAt) >= now,
    )
    .sort((a, b) => a.arrivalAt.localeCompare(b.arrivalAt))[0];
}
