import { describe, expect, it, vi } from 'vitest';
import { buildApp } from '../src/server/app.js';
import { isPredictionFeedbackSubmission } from '../src/shared/contracts.js';

const validFeedback = {
  id: '8d445f6a-b13d-43ca-8a46-f57aee159c94',
  outcome: 'no',
  reason: 'late',
  context: {
    lineId: '623',
    lineCode: '175T-10',
    direction: 1,
    stopId: '1001',
    vehicleId: '12345',
    predictedAt: '2026-12-31T12:00:00.000Z',
    predictionGeneratedAt: '2026-12-31T11:59:30.000Z',
    predictionFetchedAt: '2026-12-31T11:59:31.000Z',
    source: 'sptrans',
  },
};

describe('TC-09 — feedback contextual de previsões', () => {
  it('valida respostas restritas e contexto sem campos livres', () => {
    expect(isPredictionFeedbackSubmission(validFeedback)).toBe(true);
    expect(
      isPredictionFeedbackSubmission({
        ...validFeedback,
        context: { ...validFeedback.context, latitude: -23.5 },
      }),
    ).toBe(false);
    expect(isPredictionFeedbackSubmission({ ...validFeedback, reason: undefined })).toBe(false);
    expect(
      isPredictionFeedbackSubmission({
        ...validFeedback,
        outcome: 'yes',
        reason: undefined,
      }),
    ).toBe(true);
  });

  it('persiste resposta validada e responde idempotentemente a repetição', async () => {
    const create = vi.fn().mockResolvedValueOnce('created').mockResolvedValueOnce('duplicate');
    const app = await buildApp({ feedbackStore: { create } });
    try {
      const first = await app.inject({
        method: 'POST',
        url: '/api/feedback',
        payload: validFeedback,
      });
      const duplicate = await app.inject({
        method: 'POST',
        url: '/api/feedback',
        payload: validFeedback,
      });
      expect(first.statusCode).toBe(201);
      expect(duplicate.statusCode).toBe(200);
      expect(first.json()).toEqual({ accepted: true });
      expect(create).toHaveBeenCalledTimes(2);
      expect(create.mock.calls[0]?.[0]).toMatchObject({
        id: validFeedback.id,
        outcome: 'no',
        reason: 'late',
        context: validFeedback.context,
      });
      expect(create.mock.calls[0]?.[0].respondedAt).toMatch(/Z$/);
      expect(JSON.stringify(create.mock.calls[0]?.[0])).not.toMatch(/latitude|longitude|ip|name/i);
    } finally {
      await app.close();
    }
  });

  it('rejeita conteúdo inválido, fica desativado sem armazenamento e aplica limite', async () => {
    const create = vi.fn().mockResolvedValue('created');
    const app = await buildApp({ feedbackStore: { create }, feedbackLimitPerMinute: 1 });
    try {
      expect(
        (
          await app.inject({
            method: 'POST',
            url: '/api/feedback',
            payload: { ...validFeedback, extra: 'texto livre' },
          })
        ).statusCode,
      ).toBe(400);
      expect(
        (
          await app.inject({
            method: 'POST',
            url: '/api/feedback',
            payload: validFeedback,
          })
        ).statusCode,
      ).toBe(201);
      expect(
        (
          await app.inject({
            method: 'POST',
            url: '/api/feedback',
            payload: { ...validFeedback, id: '9d445f6a-b13d-43ca-8a46-f57aee159c94' },
          })
        ).statusCode,
      ).toBe(429);
    } finally {
      await app.close();
    }
    const disabled = await buildApp();
    try {
      const response = await disabled.inject({
        method: 'POST',
        url: '/api/feedback',
        payload: validFeedback,
      });
      expect(response.statusCode).toBe(503);
      expect(response.json().error.code).toBe('FEEDBACK_UNAVAILABLE');
    } finally {
      await disabled.close();
    }
  });

  it('limita o tamanho do corpo e esconde falhas internas do Cosmos', async () => {
    const unavailable = await buildApp({
      feedbackStore: { create: vi.fn().mockRejectedValue(new Error('internal details')) },
    });
    try {
      const large = await unavailable.inject({
        method: 'POST',
        url: '/api/feedback',
        headers: { 'content-type': 'application/json' },
        payload: JSON.stringify({ padding: 'x'.repeat(5000) }),
      });
      expect(large.statusCode).toBe(413);
      const failed = await unavailable.inject({
        method: 'POST',
        url: '/api/feedback',
        payload: validFeedback,
      });
      expect(failed.statusCode).toBe(503);
      expect(failed.body).not.toContain('internal details');
    } finally {
      await unavailable.close();
    }
  });
});
