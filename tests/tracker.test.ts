import { describe, expect, it } from 'vitest';
import { DEFAULT_TRACKER_CONFIG, trackObservation } from '../src/server/eta/tracker.js';
import { replayTracker } from '../src/server/eta/tracker-replay.js';
import type { Observation } from '../src/server/eta/observations.js';
import type { RoutePattern, ShapePoint } from '../src/server/route-patterns.js';

const shape: ShapePoint[] = [
  [0, 0, 0, null],
  [0, 0.001, 111, null],
  [0, 0.002, 222, null],
];
const pattern: RoutePattern = {
  patternId: 'p',
  tripId: 'GTFS-trip',
  routeId: 'R',
  directionId: '0',
  headsign: 'C',
  serviceId: 'weekday',
  shapeId: 'S',
  occurrences: [
    [1, 'A', null, null, null, 0],
    [2, 'B', null, null, null, 111],
    [3, 'C', null, null, null, 222],
  ],
};
const observation = (id: string, at: string, longitude: number): Observation => ({
  kind: 'position',
  lineId: '123',
  vehicleId: '9',
  capturedAt: at,
  sourceCapture: at,
  sourceLatitude: 0,
  sourceLongitude: longitude,
  latitude: 0,
  longitude,
  accessible: null,
  quality: 'valid',
  eventId: id,
  conflictKey: `9:${at}`,
});
const now = new Date('2026-01-01T10:02:00Z');

describe('TC-07-03: tracking e passagens qualificadas', () => {
  it('inicia sessão, calcula EWMA, infere passagem e rejeita duplicata/fora de ordem', () => {
    const first = trackObservation(
      observation('a', '2026-01-01T10:00:00Z', 0.0002),
      pattern,
      shape,
      'hash',
      null,
      now,
    );
    expect(first.reason).toBe('new_session');
    expect(first.state?.status).toBe('initializing');
    const second = trackObservation(
      observation('b', '2026-01-01T10:01:00Z', 0.0015),
      pattern,
      shape,
      'hash',
      first.state,
      now,
    );
    expect(second.reason).toBe('accepted');
    expect(second.state?.speedMetersPerSecond).toBeGreaterThan(0);
    expect(second.passages).toMatchObject([
      {
        kind: 'inferred',
        stopSequence: 2,
        stopId: 'B',
        intervalStart: '2026-01-01T10:00:00Z',
        intervalEnd: '2026-01-01T10:01:00Z',
        evidenceEventIds: ['a', 'b'],
      },
    ]);
    expect(
      trackObservation(
        observation('b', '2026-01-01T10:01:00Z', 0.0015),
        pattern,
        shape,
        'hash',
        second.state,
        now,
      ).reason,
    ).toBe('duplicate');
    expect(
      trackObservation(
        observation('c', '2026-01-01T10:00:30Z', 0.0015),
        pattern,
        shape,
        'hash',
        second.state,
        now,
      ).reason,
    ).toBe('out_of_order');
    const stopped = trackObservation(
      observation('d', '2026-01-01T10:01:30Z', 0.0015),
      pattern,
      shape,
      'hash',
      second.state,
      now,
    );
    expect(stopped.state?.status).toBe('stopped');
    expect(stopped.passages).toEqual([]);
  });
  it('censura salto, captura velha, fora do percurso e troca de versão', () => {
    const first = trackObservation(
      observation('a', '2026-01-01T10:00:00Z', 0),
      pattern,
      shape,
      'hash',
      null,
      now,
    );
    expect(
      trackObservation(
        observation('b', '2026-01-01T10:00:01Z', 0.002),
        pattern,
        shape,
        'hash',
        first.state,
        now,
      ).reason,
    ).toBe('implausible_jump');
    expect(
      trackObservation(
        observation('c', '2026-01-01T10:01:00Z', 0.02),
        pattern,
        shape,
        'hash',
        first.state,
        now,
      ).reason,
    ).toBe('off_route');
    expect(
      trackObservation(
        observation('d', '2026-01-01T09:00:00Z', 0),
        pattern,
        shape,
        'hash',
        first.state,
        now,
      ).reason,
    ).toBe('stale_capture');
    const changed = trackObservation(
      observation('e', '2026-01-01T10:01:00Z', 0),
      pattern,
      shape,
      'other-hash',
      first.state,
      now,
    );
    expect(changed.reason).toBe('new_session');
    expect(changed.state?.journeySessionId).not.toBe(first.state?.journeySessionId);
  });
  it('não escolhe uma volta arbitrária num loop e reinicia após lacuna', () => {
    const loop: ShapePoint[] = [
      [0, 0, 0, null],
      [0, 0.001, 111, null],
      [0, 0, 222, null],
    ];
    expect(
      trackObservation(
        observation('a', '2026-01-01T10:00:00Z', 0.0005),
        pattern,
        loop,
        'hash',
        null,
        now,
      ).reason,
    ).toBe('ambiguous');
    const first = trackObservation(
      observation('b', '2026-01-01T09:55:00Z', 0),
      pattern,
      shape,
      'hash',
      null,
      new Date('2026-01-01T09:55:00Z'),
    );
    const later = trackObservation(
      observation('c', '2026-01-01T10:00:00Z', 0.001),
      pattern,
      shape,
      'hash',
      first.state,
      now,
    );
    expect(later.reason).toBe('new_session');
    expect(later.passages).toEqual([]);
    expect(DEFAULT_TRACKER_CONFIG.maxGapSeconds).toBe(180);
  });
  it('replay libera observações pelo recebimento, preserva ordem e ignora conflitos', async () => {
    const a = observation('a', '2026-01-01T10:00:00Z', 0.0002);
    const b = observation('b', '2026-01-01T10:01:00Z', 0.0015);
    async function* records() {
      yield {
        record: {
          type: 'observation' as const,
          responseId: 'r1',
          receivedAt: '2026-01-01T10:00:10Z',
          observation: a,
          conflict: false,
        },
      };
      yield {
        record: {
          type: 'observation' as const,
          responseId: 'r2',
          receivedAt: '2026-01-01T10:01:10Z',
          observation: b,
          conflict: false,
        },
      };
      yield {
        record: {
          type: 'observation' as const,
          responseId: 'r3',
          receivedAt: '2026-01-01T10:01:11Z',
          observation: b,
          conflict: true,
        },
      };
    }
    expect(
      (await replayTracker(records(), '2026-01-01T10:00:59Z', pattern, shape, 'hash')).map(
        (row) => row.eventId,
      ),
    ).toEqual(['a']);
    const all = await replayTracker(records(), '2026-01-01T10:02:00Z', pattern, shape, 'hash');
    expect(all.map((row) => row.result.reason)).toEqual(['new_session', 'accepted']);
    expect(all[1]?.result.passages).toHaveLength(1);
  });
  it('rejeita captura futura, GPS inválido e recuo; não infere passagem com ocorrência ambígua', () => {
    const first = trackObservation(
      observation('a', '2026-01-01T10:00:00Z', 0.001),
      pattern,
      shape,
      'hash',
      null,
      now,
    );
    expect(
      trackObservation(
        observation('b', '2026-01-01T10:03:00Z', 0.001),
        pattern,
        shape,
        'hash',
        first.state,
        now,
      ).reason,
    ).toBe('future_capture');
    expect(
      trackObservation(
        { ...observation('c', '2026-01-01T10:01:00Z', 0.001), quality: 'invalid_coordinate' },
        pattern,
        shape,
        'hash',
        first.state,
        now,
      ).reason,
    ).toBe('invalid_observation');
    expect(
      trackObservation(
        { ...observation('invalid', '2026-01-01T10:01:00Z', 0.001), latitude: NaN },
        pattern,
        shape,
        'hash',
        first.state,
        now,
      ).reason,
    ).toBe('invalid_observation');
    expect(
      trackObservation(
        observation('d', '2026-01-01T10:01:00Z', 0.0001),
        pattern,
        shape,
        'hash',
        first.state,
        now,
      ).reason,
    ).toBe('backward_jump');
    const noProjection: RoutePattern = {
      ...pattern,
      occurrences: [[2, 'B', null, null, null, null]],
    };
    const accepted = trackObservation(
      observation('e', '2026-01-01T10:01:00Z', 0.0015),
      noProjection,
      shape,
      'hash',
      first.state,
      now,
    );
    expect(accepted.passages).toEqual([]);
  });

  it('censura paralelas/cruzamento sem histórico e usa continuidade com histórico plausível', () => {
    const crossing: ShapePoint[] = [
      [0, -0.001, 0, null],
      [0, 0.001, 222, null],
      [-0.001, 0, 379, null],
      [0.001, 0, 601, null],
    ];
    const center = observation('center', '2026-01-01T10:01:00Z', 0);
    expect(trackObservation(center, pattern, crossing, 'hash', null, now).reason).toBe('ambiguous');
    const before = trackObservation(
      observation('before', '2026-01-01T10:00:00Z', -0.0005),
      pattern,
      crossing,
      'hash',
      null,
      now,
    );
    expect(before.reason).toBe('new_session');
    const after = trackObservation(center, pattern, crossing, 'hash', before.state, now);
    expect(after.reason).toBe('accepted');
    expect(after.state?.progressMeters).toBeCloseTo(111, 0);

    const parallel: ShapePoint[] = [
      [0, 0, 0, null],
      [0, 0.002, 222, null],
      [0.00005, 0.002, 228, null],
      [0.00005, 0, 450, null],
    ];
    const beside = { ...center, latitude: 0.000025 };
    expect(trackObservation(beside, pattern, parallel, 'hash', null, now).reason).toBe('ambiguous');
  });

  it('encerra continuidade na garagem e não inventa passagem ao retornar', () => {
    const first = trackObservation(
      observation('a', '2026-01-01T10:00:00Z', 0.0002),
      pattern,
      shape,
      'hash',
      null,
      now,
    );
    const garage = trackObservation(
      { ...observation('garage', '2026-01-01T10:00:20Z', 0.02), latitude: 0.02 },
      pattern,
      shape,
      'hash',
      first.state,
      now,
    );
    expect(garage.reason).toBe('off_route');
    expect(garage.state).toBeNull();
    const jumped = trackObservation(
      observation('jump', '2026-01-01T10:00:02Z', 0.002),
      pattern,
      shape,
      'hash',
      first.state,
      now,
    );
    expect(jumped.reason).toBe('implausible_jump');
    const resumed = trackObservation(
      observation('resume', '2026-01-01T10:01:00Z', 0.0015),
      pattern,
      shape,
      'hash',
      garage.state,
      now,
    );
    expect(jumped.state).toEqual(first.state);
    expect(resumed.reason).toBe('new_session');
    expect(resumed.passages).toEqual([]);
    expect(resumed.state?.journeySessionId).not.toBe(first.state?.journeySessionId);
  });

  it('replay também reinicia a sessão depois de observação válida fora da rota', async () => {
    const captures = [
      observation('a', '2026-01-01T10:00:00Z', 0.0002),
      { ...observation('garage', '2026-01-01T10:00:20Z', 0.02), latitude: 0.02 },
      observation('return', '2026-01-01T10:01:00Z', 0.0015),
    ];
    async function* records() {
      for (const [index, item] of captures.entries()) {
        yield {
          record: {
            type: 'observation' as const,
            responseId: `r${index}`,
            receivedAt: item.capturedAt!,
            observation: item,
            conflict: false,
          },
        };
      }
    }
    const replayed = await replayTracker(records(), '2026-01-01T10:02:00Z', pattern, shape, 'hash');
    expect(replayed.map((entry) => entry.result.reason)).toEqual([
      'new_session',
      'off_route',
      'new_session',
    ]);
    expect(replayed[2]?.result.passages).toEqual([]);
  });

  it('separa sessões em troca de linha, veículo, percurso e nova volta; não infere passagens', () => {
    const first = trackObservation(
      observation('a', '2026-01-01T10:00:00Z', 0.0015),
      pattern,
      shape,
      'hash',
      null,
      now,
    );
    const changed = [
      { ...observation('line', '2026-01-01T10:01:00Z', 0), lineId: 'other' },
      { ...observation('vehicle', '2026-01-01T10:01:00Z', 0), vehicleId: 'other' },
    ];
    for (const candidate of changed) {
      const result = trackObservation(candidate, pattern, shape, 'hash', first.state, now);
      expect(result.reason).toBe('new_session');
      expect(result.passages).toEqual([]);
      expect(result.state?.journeySessionId).not.toBe(first.state?.journeySessionId);
    }
    const otherPattern = { ...pattern, patternId: 'other-direction' };
    expect(
      trackObservation(
        observation('direction', '2026-01-01T10:01:00Z', 0),
        otherPattern,
        shape,
        'hash',
        first.state,
        now,
      ).reason,
    ).toBe('new_session');
    const loop: ShapePoint[] = [
      [0, 0, 0, null],
      [0, 0.001, 111, null],
      [0, 0, 222, null],
    ];
    const completed = trackObservation(
      observation('end', '2026-01-01T10:00:00Z', 0.001),
      pattern,
      loop,
      'hash',
      null,
      now,
    );
    expect(completed.reason).toBe('new_session');
    const nextLap = trackObservation(
      observation('next-lap', '2026-01-01T10:01:00Z', 0),
      pattern,
      loop,
      'hash',
      completed.state,
      now,
    );
    expect(nextLap.reason).toBe('accepted');
    expect(nextLap.state?.progressMeters).toBe(222);
    expect(nextLap.passages.map((passage) => passage.stopSequence)).toEqual([3]);
    expect(nextLap.state?.journeySessionId).toBe(completed.state?.journeySessionId);
    const sameEndpoint = trackObservation(
      observation('still-at-end', '2026-01-01T10:01:30Z', 0),
      pattern,
      loop,
      'hash',
      nextLap.state,
      now,
    );
    expect(sameEndpoint.state?.progressMeters).toBe(222);
    expect(sameEndpoint.passages).toEqual([]);
  });
});
