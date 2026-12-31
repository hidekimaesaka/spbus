import { describe, expect, it } from 'vitest';
import type { Line, PredictionsResponse } from '../src/shared/contracts.js';
import { feedbackContextFor } from '../src/client/feedback-context.js';

const line: Line = {
  id: '623',
  code: '175T-10',
  direction: 1,
  destination: 'METRÔ JABAQUARA',
  circular: false,
};

describe('TC-09-03 — contexto original do feedback', () => {
  it('escolhe a previsão SPTrans mais próxima e congela seus identificadores e horários', () => {
    const now = Date.parse('2026-12-31T12:00:00.000Z');
    const response: PredictionsResponse = {
      generatedAt: '2026-12-31T11:59:40.000Z',
      fetchedAt: '2026-12-31T11:59:41.000Z',
      stale: false,
      predictions: [
        {
          stopId: '1002',
          name: 'Parada B',
          latitude: null,
          longitude: null,
          arrivals: [{ vehicleId: '2', arrivalAt: '2026-12-31T12:03:00.000Z' }],
        },
        {
          stopId: '1001',
          name: 'Parada A',
          latitude: null,
          longitude: null,
          arrivals: [{ vehicleId: '1', arrivalAt: '2026-12-31T12:01:00.000Z' }],
        },
      ],
    };
    expect(feedbackContextFor(line, response, now)).toEqual({
      lineId: '623',
      lineCode: '175T-10',
      direction: 1,
      stopId: '1001',
      vehicleId: '1',
      predictedAt: '2026-12-31T12:01:00.000Z',
      predictionGeneratedAt: '2026-12-31T11:59:40.000Z',
      predictionFetchedAt: '2026-12-31T11:59:41.000Z',
      source: 'sptrans',
    });
  });

  it('não seleciona previsão desatualizada, estimada ou distante do horário', () => {
    const now = Date.parse('2026-12-31T12:00:00.000Z');
    const base: PredictionsResponse = {
      generatedAt: '2026-12-31T11:59:40.000Z',
      fetchedAt: '2026-12-31T11:59:41.000Z',
      stale: false,
      predictions: [
        {
          stopId: '1001',
          name: 'Parada A',
          latitude: null,
          longitude: null,
          arrivals: [{ vehicleId: '1', arrivalAt: '2026-12-31T12:20:00.000Z' }],
        },
      ],
    };
    expect(feedbackContextFor(line, { ...base, stale: true }, now)).toBeNull();
    expect(
      feedbackContextFor(line, { ...base, generatedAt: '2026-12-31T11:57:00.000Z' }, now),
    ).toBeNull();
    expect(feedbackContextFor(line, base, now)).toBeNull();
  });
});
