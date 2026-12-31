// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { LineSearch } from '../src/client/LineSearch.js';
import App from '../src/client/App.js';
import { ArrivalDisplay } from '../src/client/Results.js';
import { LAST_LINE_KEY, restoreLine, saveLine } from '../src/client/persistence.js';
import type { Line } from '../src/shared/contracts.js';
import type { RouteStop } from '../src/client/route.js';
import { estimateArrivals } from '../src/client/route.js';
import { displayClock } from '../src/shared/time.js';

const line: Line = {
  id: '623',
  code: '175T-10',
  direction: 1,
  destination: 'Metrô Jabaquara',
  circular: false,
};
const second: Line = { ...line, id: '33391', direction: 2, destination: 'Metrô Santana' };
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('TC-MVP-01 — frescor da previsão no acompanhamento', () => {
  const at = Date.parse('2026-12-27T12:00:00Z');
  const stop: RouteStop = {
    id: '1',
    name: 'Parada Alfa',
    address: null,
    latitude: null,
    longitude: null,
    arrivals: [{ vehicleId: '1', arrivalAt: new Date(at + 360_000).toISOString() }],
  };
  const predictions = {
    generatedAt: new Date(at).toISOString(),
    fetchedAt: new Date(at).toISOString(),
    stale: false,
    predictions: [],
  };
  it('mostra minutos somente enquanto a referência é fresca', () => {
    const view = render(<ArrivalDisplay stop={stop} now={at + 89_000} predictions={predictions} />);
    expect(screen.getByText('5 min')).toBeTruthy();
    view.rerender(<ArrivalDisplay stop={stop} now={at + 90_000} predictions={predictions} />);
    expect(screen.getByText('Previsão desatualizada')).toBeTruthy();
    expect(screen.queryByText('5 min')).toBeNull();
    expect(screen.getByText(displayClock(stop.arrivals[0]!.arrivalAt))).toBeTruthy();
  });
  it('retira o indicador GPS quando a captura deixa de ser recente', () => {
    const tracked = {
      ...stop,
      arrivals: [
        {
          ...stop.arrivals[0]!,
          tracking: {
            gpsAssociation: true as const,
            positionCapturedAt: new Date(at).toISOString(),
          },
        },
      ],
    };
    const view = render(<ArrivalDisplay stop={tracked} now={at} predictions={predictions} />);
    expect(screen.getByText('Rastreada por GPS')).toBeTruthy();
    view.rerender(
      <ArrivalDisplay
        stop={tracked}
        now={at + 90_000}
        predictions={{ ...predictions, generatedAt: new Date(at + 90_000).toISOString() }}
      />,
    );
    expect(screen.queryByText('Rastreada por GPS')).toBeNull();
  });
  it('mostra programação identificada quando não há previsão e preserva prioridade ao vivo', () => {
    const scheduled = new Date(at + 720_000).toISOString();
    const view = render(
      <ArrivalDisplay
        stop={{ ...stop, arrivals: [] }}
        now={at}
        predictions={null}
        scheduledArrival={scheduled}
      />,
    );
    expect(
      screen.getByText('Horário aproximado da programação · sem confirmação em tempo real'),
    ).toBeTruthy();
    expect(screen.getByText(displayClock(scheduled)).closest('.scheduled-arrival')).toBeTruthy();
    view.rerender(
      <ArrivalDisplay
        stop={stop}
        now={at}
        predictions={predictions}
        scheduledArrival={scheduled}
      />,
    );
    expect(screen.getByText('6 min')).toBeTruthy();
    expect(screen.getByText('Previsão SPTrans')).toBeTruthy();
    expect(screen.queryByText(displayClock(scheduled))).toBeNull();
  });
  it('sem perfil GTFS não mostra fallback fixo e usa programação ou ausência', () => {
    const target = { ...stop, id: '2', arrivals: [] };
    const reference = {
      ...predictions,
      predictions: [
        { stopId: '1', name: stop.name, latitude: null, longitude: null, arrivals: stop.arrivals },
      ],
    };
    const result = estimateArrivals([target], ['1', '2'], reference, at);
    const view = render(<ArrivalDisplay stop={result[0]!} now={at} predictions={reference} />);
    expect(screen.getByText('Sem previsão no momento')).toBeTruthy();
    view.rerender(
      <ArrivalDisplay
        stop={result[0]!}
        now={at}
        predictions={reference}
        scheduledArrival={new Date(at + 720_000).toISOString()}
      />,
    );
    expect(screen.getByText('Horário da programação')).toBeTruthy();
  });
  it('respeita stale e retoma a contagem quando chega referência fresca', () => {
    const view = render(<ArrivalDisplay stop={stop} now={at} predictions={predictions} stale />);
    expect(screen.getByText('Previsão desatualizada')).toBeTruthy();
    view.rerender(<ArrivalDisplay stop={stop} now={at} predictions={predictions} />);
    expect(screen.getByText('6 min')).toBeTruthy();
  });
});

describe('TC-02 / TC-06 — jornada e seleção', () => {
  it('pesquisa e seleciona sentido por teclado', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ lines: [line, second] })));
    vi.stubGlobal('fetch', fetchMock);
    const select = vi.fn();
    render(<LineSearch onSelect={select} />);
    const user = userEvent.setup();
    const input = screen.getByRole('combobox');
    await user.type(input, '175');
    await screen.findByRole('option', { name: /Santana/ });
    await user.keyboard('{ArrowDown}{ArrowDown}{Enter}');
    expect(select).toHaveBeenCalledWith(second);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
  it('mostra vazio, erro e permite tentar novamente', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(new Response('{"lines":[]}'));
    vi.stubGlobal('fetch', fetchMock);
    render(<LineSearch onSelect={() => {}} />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: '9999' } });
    await screen.findByText('Não foi possível buscar linhas.');
    fireEvent.click(screen.getByRole('button', { name: 'Tentar novamente' }));
    await screen.findByText('Nenhuma linha encontrada.');
  });
  it('restaura linha e renderiza paradas com previsão indisponível', async () => {
    saveLine(line);
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async (url: string) =>
          new Response(
            JSON.stringify(
              url.includes('/stops?')
                ? {
                    stops: [
                      {
                        id: '1',
                        name: 'Parada Alfa',
                        address: null,
                        latitude: null,
                        longitude: null,
                      },
                    ],
                    coverage: 'monitored',
                    order: 'unknown',
                  }
                : {
                    generatedAt: new Date().toISOString(),
                    fetchedAt: new Date().toISOString(),
                    stale: false,
                    predictions: [],
                  },
            ),
          ),
      ),
    );
    localStorage.setItem('spbus:profile', JSON.stringify({ step: 'done', favorites: [line] }));
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^175T-10.*Jabaquara/ }));
    await screen.findByText('Parada Alfa');
    expect(screen.getByRole('heading', { name: '175T-10' })).toBeTruthy();
    expect(screen.getByText('Endereço indisponível')).toBeTruthy();
    expect(screen.getByText('Sem previsão no momento')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    await screen.findByRole('heading', { name: 'Minhas linhas' });
    expect(restoreLine()).toEqual(line);
  });
  it('tolera armazenamento corrompido e substitui seleção', () => {
    localStorage.setItem(LAST_LINE_KEY, '{broken');
    expect(restoreLine()).toBeNull();
    saveLine(line);
    saveLine(second);
    expect(restoreLine()).toEqual(second);
    expect(JSON.parse(localStorage.getItem(LAST_LINE_KEY)!)).toEqual({
      schemaVersion: 1,
      ...second,
    });
  });
});

describe('Casos alternativos da pesquisa e restauração', () => {
  it('ignora resposta antiga que conclui depois da busca atual', async () => {
    let resolveOld!: (response: Response) => void;
    const mock = vi.fn((url: string) =>
      url.includes('175')
        ? new Promise<Response>((resolve) => {
            resolveOld = resolve;
          })
        : Promise.resolve(new Response(JSON.stringify({ lines: [second] }))),
    );
    vi.stubGlobal('fetch', mock);
    const select = vi.fn();
    render(<LineSearch onSelect={select} />);
    const box = screen.getByRole('combobox');
    fireEvent.change(box, { target: { value: '175' } });
    await waitFor(() => expect(mock).toHaveBeenCalledTimes(1));
    fireEvent.change(box, { target: { value: '333' } });
    await screen.findByRole('option', { name: /Santana/ });
    resolveOld(new Response(JSON.stringify({ lines: [line] })));
    await waitFor(() => expect(screen.queryByRole('option', { name: /Jabaquara/ })).toBeNull());
    fireEvent.click(screen.getByRole('option', { name: /Santana/ }));
    expect(select).toHaveBeenCalledWith(second);
  });
  it('apaga seleção somente quando linha removida foi confirmada', async () => {
    saveLine(line);
    vi.stubGlobal(
      'fetch',
      vi.fn(
        async () =>
          new Response(
            JSON.stringify({ error: { code: 'LINE_NOT_FOUND', message: 'Linha removida' } }),
            { status: 404 },
          ),
      ),
    );
    localStorage.setItem('spbus:profile', JSON.stringify({ step: 'done', favorites: [line] }));
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /^175T-10.*Jabaquara/ }));
    await waitFor(() => expect(restoreLine()).toBeNull());
  });
});

describe('TC-06 — configuração e favoritas', () => {
  it('retoma a configuração, confirma a última linha e preserva escolhas', async () => {
    saveLine(line);
    const view = render(<App />);
    fireEvent.change(screen.getByLabelText('Como podemos chamar você?'), {
      target: { value: 'Ana' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    fireEvent.click(screen.getByLabelText('Jardim'));
    fireEvent.click(screen.getByLabelText('Extra grande'));
    view.unmount();
    const resumed = render(<App />);
    expect((screen.getByLabelText('Jardim') as HTMLInputElement).checked).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    fireEvent.click(screen.getByRole('button', { name: /Adicionar última linha/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Finalizar configuração' }));
    expect(screen.getByText('Finalizando a configuração…')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Ir para minhas linhas' }));
    expect(screen.getByText('Olá, Ana')).toBeTruthy();
    resumed.unmount();
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Minhas linhas' })).toBeTruthy();
    expect(screen.getByText('Sentido Metrô Jabaquara')).toBeTruthy();
    expect(document.documentElement.dataset.theme).toBe('jardim');
    expect(document.documentElement.dataset.size).toBe('extra');
  });
  it('permite continuar sem favoritas', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Finalizar configuração' }));
    fireEvent.click(screen.getByRole('button', { name: 'Ir para minhas linhas' }));
    expect(screen.getByText('Adicione as linhas que você usa com mais frequência.')).toBeTruthy();
  });
});

describe('Política de privacidade — publicação #49', () => {
  it('oferece acesso à política no primeiro uso e depois da configuração', () => {
    const view = render(<App />);
    expect(screen.getByRole('link', { name: 'Política de privacidade' }).getAttribute('href')).toBe(
      '/privacidade.html',
    );
    view.unmount();
    localStorage.setItem('spbus:profile', JSON.stringify({ step: 'done' }));
    render(<App />);
    expect(screen.getByRole('link', { name: 'Política de privacidade' }).getAttribute('href')).toBe(
      '/privacidade.html',
    );
  });
});
