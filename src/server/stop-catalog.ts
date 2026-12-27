import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Stop, StopPrediction } from '../shared/contracts.js';
import { distanceInMeters, validCoordinates } from '../shared/geo.js';

interface CatalogStop {
  address: string;
  latitude: number;
  longitude: number;
}
type CatalogRow = [id: string, address: string, latitude: number, longitude: number];
type RouteRow = [
  code: string,
  destination: string,
  stopIds: string[],
  loop?: boolean,
  sequence?: string[] | null,
  travelSeconds?: number[] | null,
];
interface RouteStops {
  stops: Stop[];
  circular: boolean;
  sequence?: string[];
  travelSeconds?: number[];
}
const MAX_MATCH_DISTANCE_METERS = 50;

const routeKey = (code: string, destination: string) =>
  `${code
    .trim()
    .toUpperCase()
    .replace(/-(\d)$/, '-0$1')}|${destination
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim()}`;

export class StopCatalog {
  private readonly stops = new Map<string, CatalogStop>();
  private readonly routes = new Map<string, RouteStops>();

  constructor(rows: CatalogRow[] = [], routes: RouteRow[] = []) {
    const ambiguous = new Set<string>();
    for (const [id, address, latitude, longitude] of rows) {
      if (!/^\d+$/.test(id) || !address.trim() || !validCoordinates(latitude, longitude)) continue;
      const existing = this.stops.get(id);
      if (
        existing &&
        (existing.address !== address ||
          existing.latitude !== latitude ||
          existing.longitude !== longitude)
      )
        ambiguous.add(id);
      this.stops.set(id, { address, latitude, longitude });
    }
    for (const id of ambiguous) this.stops.delete(id);
    const ambiguousRoutes = new Set<string>();
    const seenRoutes = new Set<string>();
    for (const [code, destination, ids, loop, sequence, travelSeconds] of routes) {
      const key = routeKey(code, destination);
      if (seenRoutes.has(key)) ambiguousRoutes.add(key);
      seenRoutes.add(key);
      const stops: Stop[] = [];
      for (const id of ids) {
        const stop = this.stops.get(id);
        if (stop) stops.push({ id, name: stop.address, ...stop });
      }
      if (stops.length && stops.length === ids.length)
        this.routes.set(key, {
          stops,
          circular: loop === true,
          ...(sequence &&
          sequence.length > 1 &&
          new Set(sequence).size === ids.length &&
          sequence.every((id) => ids.includes(id))
            ? {
                sequence,
                ...(travelSeconds &&
                travelSeconds.length === sequence.length &&
                travelSeconds[0] === 0 &&
                travelSeconds.every(
                  (value, index) =>
                    Number.isFinite(value) &&
                    value >= 0 &&
                    (index === 0 || value > travelSeconds[index - 1]!),
                )
                  ? { travelSeconds }
                  : {}),
              }
            : {}),
        });
    }
    for (const key of ambiguousRoutes) this.routes.delete(key);
  }

  routeStops(code: string, destination: string): RouteStops | undefined {
    return this.routes.get(routeKey(code, destination));
  }

  private find(id: string, stop: Pick<Stop, 'latitude' | 'longitude'>): CatalogStop | undefined {
    const candidate = this.stops.get(id);
    if (!candidate) return undefined;
    const distance = distanceInMeters(stop, candidate);
    return distance !== null && distance <= MAX_MATCH_DISTANCE_METERS ? candidate : undefined;
  }

  enrichStop(stop: Stop): Stop {
    const candidate = this.find(stop.id, stop);
    if (!candidate) return stop;
    return {
      ...stop,
      name: stop.name === `Parada ${stop.id}` ? candidate.address : stop.name,
      address: stop.address ?? candidate.address,
    };
  }

  enrichPrediction(prediction: StopPrediction): StopPrediction {
    const candidate = this.find(prediction.stopId, prediction);
    if (!candidate) return prediction;
    return {
      ...prediction,
      name: prediction.name === `Parada ${prediction.stopId}` ? candidate.address : prediction.name,
      address: prediction.address ?? candidate.address,
    };
  }
}

export function loadStopCatalog(path = resolve('data/sptrans-stops.json')): StopCatalog {
  try {
    const data: unknown = JSON.parse(readFileSync(path, 'utf8'));
    if (!data || typeof data !== 'object' || !('stops' in data) || !Array.isArray(data.stops))
      return new StopCatalog();
    const rows = data.stops.filter(
      (row): row is CatalogRow =>
        Array.isArray(row) &&
        row.length === 4 &&
        typeof row[0] === 'string' &&
        typeof row[1] === 'string' &&
        typeof row[2] === 'number' &&
        typeof row[3] === 'number',
    );
    const routes =
      'routes' in data && Array.isArray(data.routes)
        ? data.routes.filter(
            (row): row is RouteRow =>
              Array.isArray(row) &&
              (row.length === 3 ||
                ((row.length === 4 || row.length === 5 || row.length === 6) &&
                  typeof row[3] === 'boolean')) &&
              (row.length < 5 ||
                row[4] === null ||
                (Array.isArray(row[4]) && row[4].every((id) => typeof id === 'string'))) &&
              (row.length < 6 ||
                row[5] === null ||
                (Array.isArray(row[5]) && row[5].every((value) => typeof value === 'number'))) &&
              typeof row[0] === 'string' &&
              typeof row[1] === 'string' &&
              Array.isArray(row[2]) &&
              row[2].every((id) => typeof id === 'string'),
          )
        : [];
    return new StopCatalog(rows, routes);
  } catch {
    // An optional catalog must never prevent live Olho Vivo queries.
    return new StopCatalog();
  }
}
