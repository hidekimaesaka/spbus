import type { ScheduleTrip } from '../shared/contracts.js';

/** Approximate arrivals derived from a GTFS frequency interval (SPEC-005). */
export type Frequency = [
  startSeconds: number,
  endSeconds: number,
  headwaySeconds: number,
  exactTimes: boolean,
];

/**
 * Find the next representative arrival for an already validated service day and trip.
 * For frequency-based service, the midpoint of the remaining part of the current
 * headway window is an approximation, not an observed or guaranteed departure.
 * The caller must establish the active service, direction and stop occurrence.
 */
export function scheduledArrival(
  now: number,
  serviceDayStart: number,
  frequencies: readonly Frequency[],
  travelFromOriginSeconds: number,
): string | null {
  if (
    !Number.isFinite(now) ||
    !Number.isFinite(serviceDayStart) ||
    !Number.isFinite(travelFromOriginSeconds) ||
    travelFromOriginSeconds < 0
  )
    return null;

  let earliest = Infinity;
  for (const [start, end, headway, exact] of frequencies) {
    if (![start, end, headway].every(Number.isFinite) || start < 0 || end <= start || headway <= 0)
      continue;
    const begin = serviceDayStart + (start + travelFromOriginSeconds) * 1000;
    const finish = serviceDayStart + (end + travelFromOriginSeconds) * 1000;
    if (now >= finish) continue;
    const step = headway * 1000;
    let candidate: number;
    if (exact) {
      candidate = begin + Math.max(0, Math.ceil((now - begin) / step)) * step;
      if (candidate >= finish) continue;
    } else {
      const windowStart = begin + Math.max(0, Math.floor((now - begin) / step)) * step;
      const windowEnd = Math.min(windowStart + step, finish);
      candidate = (Math.max(now, windowStart) + windowEnd) / 2;
    }
    earliest = Math.min(earliest, candidate);
  }
  return Number.isFinite(earliest) ? new Date(earliest).toISOString() : null;
}

/** Select active São Paulo service days, including yesterday for times beyond 24:00. */
export function scheduleForStop(
  trips: ScheduleTrip[],
  stopId: string,
  now: number,
): string | undefined {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const number = (name: string) => Number(parts.find((part) => part.type === name)?.value);
  const localDate = Date.UTC(number('year'), number('month') - 1, number('day'));
  let earliest = Infinity;
  for (const day of [localDate - 86400000, localDate, localDate + 86400000]) {
    const date = new Date(day);
    const key = date.toISOString().slice(0, 10).replaceAll('-', '');
    const weekday = (date.getUTCDay() + 6) % 7;
    for (const trip of trips) {
      const offset = trip.stops[stopId];
      if (offset === undefined) continue;
      const exception = trip.exceptions.find(([exceptionDate]) => exceptionDate === key)?.[1];
      const active =
        exception === 1 ||
        (exception !== 2 &&
          key >= trip.service[7] &&
          key <= trip.service[8] &&
          trip.service[weekday]);
      if (!active) continue;
      // The current SPTrans service area uses UTC-3. No schedule is inferred from browser timezone.
      const arrival = scheduledArrival(now, day + 3 * 3600000, trip.frequencies, offset);
      const time = arrival ? Date.parse(arrival) : Infinity;
      if (time >= now && time - now <= 3 * 3600000) earliest = Math.min(earliest, time);
    }
  }
  return Number.isFinite(earliest) ? new Date(earliest).toISOString() : undefined;
}
