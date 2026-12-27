import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { gunzipSync } from 'node:zlib';
import type { ScheduleTrip } from '../shared/contracts.js';

const key = (code: string, destination: string) =>
  `${code
    .trim()
    .toUpperCase()
    .replace(/-(\d)$/, '-0$1')}|${destination
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, ' ')
    .trim()}`;

function seconds(value: string | null): number | null {
  const match = /^(\d{1,2}):(\d{2}):(\d{2})$/.exec(value ?? '');
  if (!match || Number(match[2]) > 59 || Number(match[3]) > 59) return null;
  return Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]);
}

type Row = [
  string,
  string,
  ScheduleTrip['service'],
  ScheduleTrip['frequencies'],
  [string, string | null][],
  string | null,
  ScheduleTrip['exceptions'],
];
export function loadSchedules(path = resolve('data/sptrans-stops.json')) {
  const routes = new Map<string, ScheduleTrip[]>();
  try {
    const catalog = JSON.parse(readFileSync(path, 'utf8')) as {
      metadata: { schedulesFile?: string; archiveSha256?: string };
    };
    const name = catalog.metadata.schedulesFile;
    if (!name || !/^sptrans-schedules-[a-f0-9]{64}\.json\.gz$/.test(name)) return routes;
    const bytes = readFileSync(join(dirname(path), name));
    if (name !== `sptrans-schedules-${createHash('sha256').update(bytes).digest('hex')}.json.gz`)
      return routes;
    const snapshot = JSON.parse(gunzipSync(bytes).toString('utf8')) as {
      sourceGtfsSha256: string;
      routes: Row[];
    };
    if (
      snapshot.sourceGtfsSha256 !== catalog.metadata.archiveSha256 ||
      !Array.isArray(snapshot.routes)
    )
      return routes;
    for (const [
      code,
      destination,
      service,
      frequencies,
      occurrences,
      originTime,
      exceptions,
    ] of snapshot.routes) {
      const origin = seconds(originTime);
      if (origin === null) continue;
      const stops: Record<string, number> = {};
      const repeated = new Set<string>();
      for (const [id, time] of occurrences) {
        const arrival = seconds(time);
        if (id in stops) repeated.add(id);
        if (arrival !== null && arrival >= origin) stops[id] = arrival - origin;
      }
      for (const id of repeated) delete stops[id];
      const routeKey = key(code, destination);
      const trips = routes.get(routeKey) ?? [];
      trips.push({ service, frequencies, stops, exceptions });
      routes.set(routeKey, trips);
    }
  } catch {
    return new Map<string, ScheduleTrip[]>();
  }
  return routes;
}
export function scheduleFor(
  routes: Map<string, ScheduleTrip[]>,
  code: string,
  destination: string,
) {
  return routes.get(key(code, destination));
}
