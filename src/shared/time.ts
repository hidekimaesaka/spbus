const saoPaulo = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function localParts(date: Date) {
  const parts = Object.fromEntries(
    saoPaulo.formatToParts(date).map((part) => [part.type, Number(part.value)]),
  );
  return {
    year: parts.year!,
    month: parts.month!,
    day: parts.day!,
    hour: parts.hour!,
    minute: parts.minute!,
  };
}

function parseClock(value: unknown): [number, number] | null {
  if (typeof value !== 'string' || !/^\d{2}:\d{2}$/.test(value)) return null;
  const [hour, minute] = value.split(':').map(Number);
  if (hour === undefined || minute === undefined || hour > 23 || minute > 59) return null;
  return [hour, minute];
}

function localClockToDate(reference: Date, hour: number, minute: number, dayOffset: number) {
  const parts = localParts(reference);
  const local = Date.UTC(parts.year, parts.month - 1, parts.day + dayOffset, hour, minute);
  // Derive local offset using Intl rather than assuming the current UTC offset forever.
  const guess = new Date(local);
  const shown = localParts(guess);
  const represented = Date.UTC(shown.year, shown.month - 1, shown.day, shown.hour, shown.minute);
  return new Date(local + (local - represented));
}

export function referenceTime(clock: unknown, fetchedAt: Date): Date | null {
  const parsed = parseClock(clock);
  if (!parsed) return null;
  const candidates = [-1, 0, 1].map((day) =>
    localClockToDate(fetchedAt, parsed[0], parsed[1], day),
  );
  const nearest = candidates.sort(
    (a, b) =>
      Math.abs(a.getTime() - fetchedAt.getTime()) - Math.abs(b.getTime() - fetchedAt.getTime()),
  )[0]!;
  // Reference is minute-resolution; permit small server clock skew only.
  return nearest.getTime() <= fetchedAt.getTime() + 60_000 ? nearest : null;
}

export function arrivalTime(clock: unknown, reference: Date): string | null {
  const parsed = parseClock(clock);
  if (!parsed) return null;
  for (const day of [0, 1]) {
    const date = localClockToDate(reference, parsed[0], parsed[1], day);
    const delta = date.getTime() - reference.getTime();
    if (delta >= 0 && delta <= 180 * 60_000) return date.toISOString();
  }
  return null;
}

export function displayClock(iso: string) {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(iso));
}

export function remainingTime(iso: string, now: number) {
  const delta = Date.parse(iso) - now;
  if (!Number.isFinite(delta) || delta < 0) return null;
  if (delta === 0) return 'Agora';
  if (delta <= 60_000) return 'Menos de 1 min';
  return `${Math.ceil(delta / 60_000)} min`;
}
