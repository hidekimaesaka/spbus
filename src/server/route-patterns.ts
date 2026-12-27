import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';

export type ShapePoint = [
  latitude: number,
  longitude: number,
  meters: number,
  rawDistance: number | null,
];
export type StopOccurrence = [
  sequence: number,
  stopId: string,
  arrival: string | null,
  departure: string | null,
  rawDistance: number | null,
  meters: number | null,
];
export interface RoutePattern {
  patternId: string;
  tripId: string;
  routeId: string;
  directionId: string | null;
  headsign: string | null;
  serviceId: string | null;
  shapeId: string;
  occurrences: StopOccurrence[];
}
export interface PatternSnapshot {
  schemaVersion: 1;
  sourceGtfsSha256: string;
  services: Record<
    string,
    [boolean, boolean, boolean, boolean, boolean, boolean, boolean, string, string]
  >;
  serviceExceptions?: [serviceId: string, date: string, exceptionType: 1 | 2][];
  shapes: Record<string, { points: ShapePoint[]; rawToMeters: number | null; rawUnit: string }>;
  patterns: RoutePattern[];
}

export function loadPatternSnapshot(catalogPath: string): PatternSnapshot | undefined {
  try {
    const catalog = JSON.parse(readFileSync(catalogPath, 'utf8')) as {
      metadata?: { archiveSha256?: string; patternsFile?: string };
    };
    const hash = catalog.metadata?.archiveSha256;
    const name = catalog.metadata?.patternsFile;
    if (!hash || !/^[a-f0-9]{64}$/.test(hash) || name !== `sptrans-patterns-${hash}.json.gz`)
      return undefined;
    const snapshot = JSON.parse(
      gunzipSync(readFileSync(join(dirname(catalogPath), name))).toString('utf8'),
    ) as PatternSnapshot;
    if (
      snapshot.schemaVersion !== 1 ||
      snapshot.sourceGtfsSha256 !== hash ||
      !Array.isArray(snapshot.patterns) ||
      !snapshot.shapes ||
      !snapshot.services
    )
      return undefined;
    return snapshot;
  } catch {
    return undefined;
  }
}
