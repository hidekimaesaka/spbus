import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { gunzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';

export function patternReference(name: unknown, sourceSha: unknown, bytes: Buffer): boolean {
  if (
    typeof name !== 'string' ||
    typeof sourceSha !== 'string' ||
    !/^[a-f0-9]{64}$/.test(sourceSha)
  )
    return false;
  const legacy = `sptrans-patterns-${sourceSha}.json.gz`;
  if (name === legacy) return true;
  const contentHash = createHash('sha256').update(bytes).digest('hex');
  return name === `sptrans-patterns-${sourceSha}-${contentHash}.json.gz`;
}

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
  /** GTFS service-day seconds; optional for older snapshots. No phase implied when exactTimes=false. */
  frequencies?: Record<
    string,
    [startSeconds: number, endSeconds: number, headwaySeconds: number, exactTimes: boolean][]
  >;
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
    if (
      !hash ||
      !name ||
      !/^[a-f0-9]{64}$/.test(hash) ||
      !/^sptrans-patterns-[a-f0-9]{64}(?:-[a-f0-9]{64})?\.json\.gz$/.test(name)
    )
      return undefined;
    const bytes = readFileSync(join(dirname(catalogPath), name));
    if (!patternReference(name, hash, bytes)) return undefined;
    const snapshot = JSON.parse(gunzipSync(bytes).toString('utf8')) as PatternSnapshot;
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
