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
const MAX_MATCH_DISTANCE_METERS = 50;

export class StopCatalog {
  private readonly stops = new Map<string, CatalogStop>();

  constructor(rows: CatalogRow[] = []) {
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
    return new StopCatalog(rows);
  } catch {
    // An optional catalog must never prevent live Olho Vivo queries.
    return new StopCatalog();
  }
}
