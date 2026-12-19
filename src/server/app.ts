import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { resolve } from 'node:path';
import { existsSync } from 'node:fs';
import type { LinesResponse, StopsResponse, PredictionsResponse } from '../shared/contracts.js';
import { normalizeQuery, validQuery } from '../shared/contracts.js';
import { SptransClient } from './sptrans.js';
import { ApiError, limited } from './errors.js';
import { Cache } from './cache.js';
import { normalizeLines, normalizeStops, normalizePredictions } from './normalization.js';

interface AppOptions {
  client?: Pick<SptransClient, 'get'>;
  staticRoot?: string;
  limitPerMinute?: number;
}

export async function buildApp(options: AppOptions = {}) {
  const app = Fastify({ logger: false });
  const client =
    options.client ??
    new SptransClient({
      token: process.env.SPTRANS_TOKEN ?? '',
      maxConcurrent: Number(process.env.SPTRANS_MAX_CONCURRENT ?? 5),
      maxPerMinute: Number(process.env.SPTRANS_MAX_PER_MINUTE ?? 120),
      timeoutMs: Number(process.env.SPTRANS_TIMEOUT_MS ?? 8000),
    });
  const linesCache = new Cache<LinesResponse>(600_000);
  const stopsCache = new Cache<StopsResponse>(86_400_000);
  const predictionsCache = new Cache<PredictionsResponse>(20_000);
  const ipRequests = new Map<string, { start: number; count: number }>();
  const limit = options.limitPerMinute ?? Number(process.env.API_LIMIT_PER_MINUTE ?? 60);

  app.setErrorHandler((error, _request, reply) => {
    const known =
      error instanceof ApiError
        ? error
        : new ApiError(500, 'INTERNAL_ERROR', 'Não foi possível concluir a consulta.');
    if (known.status === 429) reply.header('Retry-After', '60');
    return reply.status(known.status).send({ error: { code: known.code, message: known.message } });
  });

  app.register(
    async (api) => {
      api.addHook('onRequest', async (request) => {
        const now = Date.now();
        for (const [ip, window] of ipRequests)
          if (now - window.start >= 60_000) ipRequests.delete(ip);
        const existing = ipRequests.get(request.ip);
        if (!existing && ipRequests.size >= 10_000) throw limited();
        const window = existing ?? { start: now, count: 0 };
        if (window.count >= limit) throw limited();
        window.count++;
        ipRequests.set(request.ip, window);
      });
      api.get<{ Querystring: { query?: unknown } }>('/lines', async (request) => {
        const query =
          typeof request.query.query === 'string' ? normalizeQuery(request.query.query) : '';
        if (!validQuery(query))
          throw new ApiError(
            400,
            'INVALID_QUERY',
            'Digite de 2 a 32 caracteres do código da linha.',
          );
        return linesCache.get(query, async () => {
          const upstreamQuery = /^[A-Z0-9]{4}\d{2}$/.test(query)
            ? query.slice(0, 4) + '-' + query.slice(4)
            : query;
          const data = await client.get('/Linha/Buscar', { termosBusca: upstreamQuery });
          return { lines: normalizeLines(data, query) };
        });
      });
      const lineId = (value: string) => {
        if (!/^\d{1,10}$/.test(value) || Number(value) <= 0 || Number(value) > 2147483647)
          throw new ApiError(400, 'INVALID_LINE', 'Linha inválida.');
        return String(Number(value));
      };
      api.get<{ Params: { lineId: string } }>('/lines/:lineId/stops', async (request) => {
        const id = lineId(request.params.lineId);
        return stopsCache.get(id, async () => ({
          stops: normalizeStops(
            await client.get('/Parada/BuscarParadasPorLinha', { codigoLinha: id }),
          ),
          coverage: 'monitored',
          order: 'unknown',
        }));
      });
      api.get<{ Params: { lineId: string } }>('/lines/:lineId/predictions', async (request) => {
        const id = lineId(request.params.lineId);
        return predictionsCache.get(
          id,
          async () =>
            normalizePredictions(
              await client.get('/Previsao/Linha', { codigoLinha: id }),
              new Date(),
            ),
          (previous) => ({ ...previous, stale: true }),
        );
      });
      api.setNotFoundHandler((_request, reply) =>
        reply
          .status(404)
          .send({ error: { code: 'NOT_FOUND', message: 'Operação não encontrada.' } }),
      );
    },
    { prefix: '/api' },
  );
  const staticRoot = options.staticRoot ?? resolve('dist/client');
  if (existsSync(staticRoot)) {
    await app.register(fastifyStatic, { root: staticRoot });
  } else {
    app.get('/', async (_request, reply) =>
      reply.type('text/plain').send('spbus: frontend disponível via Vite em desenvolvimento.'),
    );
  }
  return app;
}
