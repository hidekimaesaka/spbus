// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Results } from '../src/client/Results.js';
import { useLocationAccess } from '../src/client/location.js';
import type { Line } from '../src/shared/contracts.js';

const line: Line = {
  id: '623',
  code: '175T-10',
  direction: 1,
  destination: 'Metrô Jabaquara',
  circular: false,
};
const stops = {
  stops: [{ id: '1', name: 'Parada Alfa', address: 'Rua A', latitude: -23.55, longitude: -46.63 }],
  coverage: 'monitored',
  order: 'unknown',
};
const payload = (time: number) => ({
  generatedAt: new Date(time).toISOString(),
  fetchedAt: new Date(time).toISOString(),
  stale: false,
  predictions: [
    {
      stopId: '1',
      name: 'Parada Alfa',
      latitude: -23.55,
      longitude: -46.63,
      arrivals: [{ vehicleId: '1', arrivalAt: new Date(time + 360_000).toISOString() }],
    },
  ],
});
function TestResults() {
  const locationAccess = useLocationAccess(true);
  return (
    <Results line={line} onBack={() => {}} onRemoved={() => {}} locationAccess={locationAccess} />
  );
}
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
describe('TC-05 — atualização e recuperação', () => {
  it('polling a cada 30s, pausa oculta, mantém dado anterior em falha e retoma', async () => {
    vi.useFakeTimers();
    const time = Date.parse('2026-12-19T05:00:00Z');
    vi.setSystemTime(time);
    let hidden = false;
    let fail = false;
    vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
    const fetchMock = vi.fn(async (url: string) =>
      url.includes('/stops?')
        ? new Response(JSON.stringify(stops))
        : fail
          ? new Response('{}', { status: 503 })
          : new Response(JSON.stringify(payload(Date.now()))),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<TestResults />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(screen.getByText('6 min')).toBeTruthy();
    const refresh = screen.getByRole('button', { name: 'Atualizar previsões' });
    refresh.focus();
    fail = true;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });
    expect(fetchMock.mock.calls.filter(([url]) => url.endsWith('/predictions'))).toHaveLength(2);
    expect(screen.getByText('Não foi possível carregar as previsões.')).toBeTruthy();
    expect(screen.getByText('Parada Alfa')).toBeTruthy();
    expect(document.activeElement).toBe(refresh);
    hidden = true;
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
      await vi.advanceTimersByTimeAsync(300_000);
    });
    expect(fetchMock.mock.calls.filter(([url]) => url.endsWith('/predictions'))).toHaveLength(2);
    fail = false;
    hidden = false;
    await act(async () => {
      document.dispatchEvent(new Event('visibilitychange'));
      await vi.advanceTimersByTimeAsync(0);
    });
    expect(fetchMock.mock.calls.filter(([url]) => url.endsWith('/predictions'))).toHaveLength(3);
    expect(screen.getByText('6 min')).toBeTruthy();
  });
  it('sinaliza previsão antiga e suspende contagem após 90s', async () => {
    vi.useFakeTimers();
    const time = Date.parse('2026-12-19T05:00:00Z');
    vi.setSystemTime(time);
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async (url: string) =>
          new Response(JSON.stringify(url.includes('/stops?') ? stops : payload(time))),
      ),
    );
    render(<TestResults />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(90_000);
    });
    expect(screen.getByText(/Dados desatualizados. Última atualização/)).toBeTruthy();
    expect(screen.getByText('Previsão desatualizada')).toBeTruthy();
    expect(screen.queryByText(/^\d+ min$/)).toBeNull();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(210_000);
    });
    expect(screen.getByText('Previsão desatualizada')).toBeTruthy();
    expect(screen.queryByText(/^\d+ min$/)).toBeNull();
  });
  it('solicita localização somente após ação e destaca mesmo sem ETA', async () => {
    const request = vi.fn((success: PositionCallback) =>
      success({
        coords: {
          latitude: -23.55,
          longitude: -46.63,
          accuracy: 150,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      } as GeolocationPosition),
    );
    Object.defineProperty(navigator, 'geolocation', {
      configurable: true,
      value: { getCurrentPosition: request },
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async (url: string) =>
          new Response(
            JSON.stringify(
              url.includes('/stops?') ? stops : { ...payload(Date.now()), predictions: [] },
            ),
          ),
      ),
    );
    render(<TestResults />);
    expect(request).not.toHaveBeenCalled();
    await screen.findByText('Parada Alfa');
    fireEvent.click(screen.getByRole('button', { name: 'Encontrar ponto mais próximo' }));
    await screen.findByRole('region', { name: 'Ponto monitorado mais próximo' });
    expect(request).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Sua localização é aproximada.')).toBeTruthy();
    expect(screen.getAllByText('Sem previsão no momento')).toHaveLength(2);
  });
});
