// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { PredictionFeedbackContext } from '../src/shared/contracts.js';

vi.mock('../src/client/api.js', () => ({
  submitPredictionFeedback: vi.fn(),
}));

import { submitPredictionFeedback } from '../src/client/api.js';

const context: PredictionFeedbackContext = {
  lineId: '623',
  lineCode: '175T-10',
  direction: 1,
  stopId: '1001',
  vehicleId: '12345',
  predictedAt: '2026-12-31T12:00:00.000Z',
  predictionGeneratedAt: '2026-12-31T11:59:30.000Z',
  predictionFetchedAt: '2026-12-31T11:59:31.000Z',
  source: 'sptrans',
};
const submit = vi.mocked(submitPredictionFeedback);

async function component() {
  vi.resetModules();
  return (await import('../src/client/PredictionFeedback.js')).PredictionFeedback;
}

beforeEach(() => {
  sessionStorage.clear();
  submit.mockReset();
  submit.mockResolvedValue({ accepted: true });
});

afterEach(() => {
  cleanup();
  sessionStorage.clear();
});

describe('TC-09-01/02 — solicitação inline de feedback', () => {
  it('espera o horário original, envia Sim e agradece', async () => {
    const PredictionFeedback = await component();
    const view = render(
      <PredictionFeedback context={context} now={Date.parse('2026-12-31T11:59:59.000Z')} />,
    );
    expect(screen.queryByText('O ônibus chegou no tempo previsto?')).toBeNull();
    view.rerender(<PredictionFeedback context={context} now={Date.parse(context.predictedAt)} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Sim' }));
    await waitFor(() => expect(submit).toHaveBeenCalledOnce());
    expect(submit.mock.calls[0]?.[0]).toMatchObject({
      outcome: 'yes',
      context,
    });
    expect(screen.getByRole('status').textContent).toBe('Obrigado pelo retorno.');
  });

  it('solicita motivo de Não e permite recuperar falha com o mesmo ID', async () => {
    const PredictionFeedback = await component();
    submit.mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce({ accepted: true });
    render(<PredictionFeedback context={context} now={Date.parse(context.predictedAt)} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Não' }));
    fireEvent.click(screen.getByRole('button', { name: 'Chegou atrasado' }));
    await screen.findByRole('alert');
    expect(submit.mock.calls[0]?.[0]).toMatchObject({
      outcome: 'no',
      reason: 'late',
      context,
    });
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    await waitFor(() => expect(submit).toHaveBeenCalledTimes(2));
    expect(submit.mock.calls[0]?.[0].id).toBe(submit.mock.calls[1]?.[0].id);
    await screen.findByText('Obrigado pelo retorno.');
  });

  it('não repete a solicitação na mesma sessão', async () => {
    const PredictionFeedback = await component();
    const first = render(
      <PredictionFeedback context={context} now={Date.parse(context.predictedAt)} />,
    );
    await screen.findByRole('button', { name: 'Sim' });
    await waitFor(() =>
      expect(sessionStorage.getItem('spbus:prediction-feedback:prompted')).toBe('yes'),
    );
    first.unmount();
    const Second = await component();
    render(<Second context={context} now={Date.parse(context.predictedAt)} />);
    expect(screen.queryByRole('button', { name: 'Sim' })).toBeNull();
  });
});
