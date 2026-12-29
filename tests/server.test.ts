import { describe, it, expect, vi } from 'vitest';
import { resolve } from 'node:path';
import { buildApp } from '../src/server/app.js';
import { SptransClient } from '../src/server/sptrans.js';
import { Cache } from '../src/server/cache.js';
import { normalizeLines, normalizePredictions } from '../src/server/normalization.js';
import { referenceTime, arrivalTime, remainingTime } from '../src/shared/time.js';
import { mergeStops, nextArrival } from '../src/client/route.js';

const lines = [
  { cl: 623, lc: false, lt: '175T', sl: 1, tl: 10, tp: 'METRÔ JABAQUARA', ts: 'METRÔ SANTANA' },
  { cl: 33391, lc: false, lt: '175T', sl: 2, tl: 10, tp: 'METRÔ JABAQUARA', ts: 'METRÔ SANTANA' },
  { cl: 711, lc: true, lt: '175T', sl: 1, tl: 21, tp: 'TERMINAL', ts: 'CIRCULAR' },
];
const stops = [
  { cp: 1, np: 'Zeta', ed: 'Rua A', py: -23.5, px: -46.6 },
  { cp: 2, np: 'Alfa', ed: '', py: 999, px: -46.6 },
];
const predictions = {
  hr: '23:59',
  ps: [
    {
      cp: 1,
      np: 'Zeta',
      py: -23.5,
      px: -46.6,
      vs: [
        { p: '123', t: '00:03' },
        { p: '124', t: '23:00' },
      ],
    },
    { cp: 3, np: '', py: -23.6, px: -46.7, vs: [] },
  ],
};

describe('TC-01 / TC-02 — pesquisa e contratos', () => {
  it('normaliza sentido, ordena e filtra código exato, preserva circular', () => {
    expect(normalizeLines(lines, '175T10').map((l) => l.destination)).toEqual([
      'METRÔ JABAQUARA',
      'METRÔ SANTANA',
    ]);
    const suggestions = normalizeLines(lines, '175T');
    expect(suggestions.map((l) => l.id)).toEqual(['623', '33391', '711']);
    expect(suggestions[2]?.circular).toBe(true);
  });
  it('valida entrada, retorna vazio e deduplica requisições', async () => {
    const get = vi.fn(async () => lines);
    const app = await buildApp({ client: { get } });
    try {
      expect((await app.inject('/api/lines?query=1')).statusCode).toBe(400);
      const [a, b] = await Promise.all([
        app.inject('/api/lines?query=175T'),
        app.inject('/api/lines?query=175T'),
      ]);
      expect(a.statusCode).toBe(200);
      expect(a.json()).toEqual(b.json());
      expect(get).toHaveBeenCalledTimes(1);
      expect((await app.inject('/api/lines?query=9999')).json()).toEqual({ lines: [] });
      expect((await app.inject('/api/lines/abc/stops')).statusCode).toBe(400);
    } finally {
      await app.close();
    }
  });
  it('limita requisições e converte resposta inválida sem expor payload', async () => {
    const app = await buildApp({
      client: { get: async () => ({ invalid: 'secret-value' }) },
      limitPerMinute: 1,
    });
    try {
      const first = await app.inject('/api/lines?query=175T');
      expect(first.statusCode).toBe(502);
      expect(first.body).not.toContain('secret-value');
      expect((await app.inject('/api/lines?query=175T')).statusCode).toBe(429);
    } finally {
      await app.close();
    }
  });
});

describe('TC-INT — sessão, cache e limites', () => {
  it('autentica uma vez em concorrência e renova após expiração', async () => {
    let login = 0;
    let upstream = 0;
    const fake: typeof fetch = vi.fn(async (input, init) => {
      const url = String(input);
      if (url.includes('/Login/')) {
        login++;
        return new Response('true', {
          headers: { 'set-cookie': `apiCredentials=session${login}; HttpOnly; Path=/` },
        });
      }
      upstream++;
      const cookie = new Headers(init?.headers).get('cookie');
      if (cookie === 'apiCredentials=session1') return new Response('{}', { status: 401 });
      return new Response('[]');
    });
    const client = new SptransClient({
      token: 'test-only',
      fetch: fake,
      baseUrl: 'https://test.invalid',
    });
    expect(
      await Promise.all([client.get('/Linha/Buscar', {}), client.get('/Linha/Buscar', {})]),
    ).toEqual([[], []]);
    expect(login).toBe(2);
    expect(upstream).toBe(4);
  });
  it('falha autenticando sem vazar segredo', async () => {
    const client = new SptransClient({
      token: 'test-only',
      fetch: async () => new Response('false'),
    });
    await expect(client.get('/Linha/Buscar', {})).rejects.toMatchObject({ code: 'UPSTREAM_AUTH' });
  });
  it('respeita limite global e Retry-After', async () => {
    let calls = 0;
    const client = new SptransClient({
      token: 'test-only',
      maxPerMinute: 2,
      fetch: async () => {
        calls++;
        return calls === 1
          ? new Response('true', { headers: { 'set-cookie': 'apiCredentials=session' } })
          : new Response('[]');
      },
    });
    await client.get('/Linha/Buscar', {});
    await expect(client.get('/Linha/Buscar', {})).rejects.toMatchObject({ status: 429 });
    expect(calls).toBe(2);
    const backoff = new SptransClient({
      token: 'test-only',
      fetch: async () => new Response('{}', { status: 429, headers: { 'Retry-After': '120' } }),
    });
    await expect(backoff.get('/Linha/Buscar', {})).rejects.toMatchObject({ status: 503 });
  });
  it('coalesce, TTL, fallback de erro e LRU', async () => {
    let now = 0;
    const cache = new Cache<number>(10, 1, () => now);
    const load = vi.fn(async () => 1);
    expect(await Promise.all([cache.get('a', load), cache.get('a', load)])).toEqual([1, 1]);
    expect(load).toHaveBeenCalledTimes(1);
    now = 11;
    expect(
      await cache.get(
        'a',
        async () => {
          throw new Error('fail');
        },
        (v) => v + 10,
      ),
    ).toBe(11);
    await cache.get('b', async () => 2);
    await cache.get('a', load);
    expect(load).toHaveBeenCalledTimes(2);
  });
});

describe('TC-03 / TC-05 — paradas e chegada', () => {
  it('preserva catálogo e parada exclusiva de previsão, ordem alfabética e endereço ausente', async () => {
    const app = await buildApp({
      client: { get: async (path) => (path.includes('Parada') ? stops : predictions) },
    });
    try {
      const res = await app.inject('/api/lines/623/stops');
      expect(res.statusCode).toBe(200);
      const normalized = normalizePredictions(predictions, new Date('2026-12-20T02:59:00Z'));
      const merged = mergeStops(res.json().stops, normalized.predictions);
      expect(merged.map((stop) => stop.name)).toEqual(['Alfa', 'Parada 3', 'Zeta']);
      expect(merged[0]?.address).toBeNull();
      expect(merged[0]?.latitude).toBeNull();
      expect(merged[1]?.address).toBeNull();
      expect(merged[1]?.latitude).toBe(-23.6);
      expect(merged[2]?.arrivals).toEqual([
        { vehicleId: '123', arrivalAt: '2026-12-20T03:03:00.000Z' },
      ]);
    } finally {
      await app.close();
    }
  });
  it('calcula virada de dia, horário passado e minutos', () => {
    const reference = referenceTime('23:59', new Date('2026-12-20T02:59:30Z'))!;
    const arrival = arrivalTime('00:03', reference)!;
    expect(remainingTime(arrival, reference.getTime())).toBe('4 min');
    expect(arrivalTime('23:00', reference)).toBeNull();
    expect(referenceTime('25:00', reference)).toBeNull();
    expect(remainingTime(arrival, Date.parse(arrival) + 1)).toBeNull();
    expect(
      nextArrival([{ vehicleId: '1', arrivalAt: arrival }], Date.parse(arrival) + 1),
    ).toBeUndefined();
    expect(remainingTime(arrival, Date.parse(arrival) - 30_000)).toBe('Menos de 1 min');
  });
});

describe('TC-OPS — health e timeout', () => {
  it('health não consulta upstream e respostas continuam sanitizadas', async () => {
    const get = vi.fn(async () => {
      throw new Error('private-token');
    });
    const app = await buildApp({ client: { get } });
    try {
      const health = await app.inject('/health');
      expect(health.statusCode).toBe(200);
      expect(health.json()).toEqual({ status: 'ok' });
      expect(get).not.toHaveBeenCalled();
      const invalid = await app.inject('/api/lines?query=175');
      expect(invalid.body).not.toContain('private-token');
    } finally {
      await app.close();
    }
  });
  it('timeout real do transporte é convertido em erro 504 após tentativa limitada', async () => {
    let calls = 0;
    const client = new SptransClient({
      token: 'test-only',
      timeoutMs: 10,
      fetch: async (_url, init) => {
        calls++;
        return new Promise<Response>((_resolve, reject) =>
          init?.signal?.addEventListener('abort', () => reject(init.signal?.reason), {
            once: true,
          }),
        );
      },
    });
    await expect(client.get('/Linha/Buscar', {})).rejects.toMatchObject({
      status: 504,
      code: 'UPSTREAM_TIMEOUT',
    });
    expect(calls).toBe(2);
  });
});

describe('GPS na previsão oficial', () => {
  it('associa somente posição válida e recente do mesmo veículo', () => {
    const at = new Date('2026-12-27T12:00:00Z');
    const response = (ta: string, py: number | null) => ({
      hr: '09:00',
      ps: [
        { cp: 1, np: 'Ponto', py: -23, px: -46, vs: [{ p: 12, t: '09:05', ta, py, px: -46.6 }] },
      ],
    });
    const arrival = (ta: string, py: number | null) =>
      normalizePredictions(response(ta, py), at).predictions[0]!.arrivals[0]!;
    expect(arrival('2026-12-27T11:59:30Z', -23.5).tracking?.gpsAssociation).toBe(true);
    expect(arrival('2026-12-27T11:58:00Z', -23.5).tracking).toBeUndefined();
    expect(arrival('2026-12-27T11:59:30Z', null).tracking).toBeUndefined();
  });
});

describe('Política de privacidade — publicação #49', () => {
  it('serve a política pública em HTML e seu CSS sem chamar a SPTrans', async () => {
    const get = vi.fn(async () => []);
    const app = await buildApp({ client: { get }, staticRoot: resolve('public') });
    try {
      const policy = await app.inject('/privacidade.html');
      expect(policy.statusCode).toBe(200);
      expect(policy.headers['content-type']).toContain('text/html');
      expect(policy.body).toContain('Política de privacidade do SPBus');
      expect((await app.inject('/privacidade.css')).statusCode).toBe(200);
      expect(get).not.toHaveBeenCalled();
    } finally {
      await app.close();
    }
  });
});
