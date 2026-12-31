import Fastify, { LogController } from 'fastify';
import fastifyStatic from '@fastify/static';
import { resolve } from 'node:path';
import { existsSync } from 'node:fs';
import type {
  LinesResponse,
  PredictionFeedbackRecord,
  StopsResponse,
  PredictionsResponse,
} from '../shared/contracts.js';
import { isPredictionFeedbackSubmission, normalizeQuery, validQuery } from '../shared/contracts.js';
import { SptransClient } from './sptrans.js';
import { ApiError, limited } from './errors.js';
import {
  feedbackStoreFromEnvironment,
  type PredictionFeedbackStore,
} from './prediction-feedback.js';
import { Cache } from './cache.js';
import { normalizeLines, normalizeStops, normalizePredictions } from './normalization.js';
import { loadStopCatalog, type StopCatalog } from './stop-catalog.js';
import { loadSchedules, scheduleFor } from './schedules.js';

interface AppOptions {
  client?: Pick<SptransClient, 'get'>;
  staticRoot?: string;
  limitPerMinute?: number;
  logger?: boolean;
  stopCatalog?: StopCatalog;
  feedbackStore?: PredictionFeedbackStore;
  feedbackLimitPerMinute?: number;
}

export async function buildApp(options: AppOptions = {}) {
  const app = Fastify({
    logger: options.logger ?? false,
    logController: new LogController({ disableRequestLogging: true }),
    trustProxy: process.env.TRUST_PROXY
      ? process.env.TRUST_PROXY.split(',').map((value) => value.trim())
      : false,
  });
  app.addHook('onRequest', async (_request, reply) => {
    reply.header('X-Content-Type-Options', 'nosniff');
    reply.header('Referrer-Policy', 'no-referrer');
    reply.header('Permissions-Policy', 'geolocation=(self)');
    reply.header(
      'Content-Security-Policy',
      "default-src 'self'; script-src 'self'; style-src 'self'; font-src 'self'; connect-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
    );
  });
  app.get('/health', async () => ({ status: 'ok' }));
  app.addHook('onResponse', async (request, reply) => {
    request.log.info(
      {
        route: request.routeOptions.url ?? 'unknown',
        status: reply.statusCode,
        durationMs: Math.round(reply.elapsedTime),
      },
      'http_response',
    );
  });
  const stopCatalog = options.stopCatalog ?? loadStopCatalog();
  const schedules = options.stopCatalog ? new Map() : loadSchedules();
  const client =
    options.client ??
    new SptransClient({
      token: process.env.SPTRANS_TOKEN ?? '',
      maxConcurrent: Number(process.env.SPTRANS_MAX_CONCURRENT ?? 5),
      maxPerMinute: Number(process.env.SPTRANS_MAX_PER_MINUTE ?? 120),
      timeoutMs: Number(process.env.SPTRANS_TIMEOUT_MS ?? 8000),
    });
  const cache = <T>(name: string, ttl: number) =>
    new Cache<T>(ttl, 1000, Date.now, (event) =>
      app.log.info({ cache: name, event }, 'cache_access'),
    );
  const linesCache = cache<LinesResponse>('lines', 600_000);
  const stopsCache = cache<StopsResponse>('stops', 86_400_000);
  const predictionsCache = cache<PredictionsResponse>('predictions', 20_000);
  const feedbackStore = options.feedbackStore ?? feedbackStoreFromEnvironment();
  async function upstream(path: string, params: Record<string, string>) {
    const started = Date.now();
    try {
      const response = await client.get(path, params);
      app.log.info({ operation: path, durationMs: Date.now() - started }, 'upstream_success');
      return response;
    } catch (error) {
      app.log.warn(
        {
          operation: path,
          durationMs: Date.now() - started,
          code: error instanceof ApiError ? error.code : 'UPSTREAM_ERROR',
        },
        'upstream_error',
      );
      throw error;
    }
  }
  const ipRequests = new Map<string, { start: number; count: number }>();
  const limit = options.limitPerMinute ?? Number(process.env.API_LIMIT_PER_MINUTE ?? 60);
  const feedbackRequests = new Map<string, { start: number; count: number }>();
  const feedbackLimit = options.feedbackLimitPerMinute ?? 5;

  function limitFeedback(ip: string) {
    const now = Date.now();
    for (const [key, window] of feedbackRequests)
      if (now - window.start >= 60_000) feedbackRequests.delete(key);
    const existing = feedbackRequests.get(ip);
    if (!existing && feedbackRequests.size >= 10_000) throw limited();
    const window = existing ?? { start: now, count: 0 };
    if (window.count >= feedbackLimit) throw limited();
    window.count++;
    feedbackRequests.set(ip, window);
  }

  app.setErrorHandler((error, _request, reply) => {
    const known =
      error instanceof ApiError
        ? error
        : typeof error === 'object' &&
            error !== null &&
            'code' in error &&
            error.code === 'FST_ERR_CTP_BODY_TOO_LARGE'
          ? new ApiError(413, 'PAYLOAD_TOO_LARGE', 'Resposta de feedback muito grande.')
          : new ApiError(500, 'INTERNAL_ERROR', 'Não foi possível concluir a consulta.');
    app.log.warn({ code: known.code, status: known.status }, 'request_error');
    if (known.status === 429) reply.header('Retry-After', '60');
    return reply.status(known.status).send({ error: { code: known.code, message: known.message } });
  });

  app.register(
    async (api) => {
      api.addHook('onRequest', async (request, reply) => {
        reply.header('Cache-Control', 'no-store');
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
          const data = await upstream('/Linha/Buscar', { termosBusca: upstreamQuery });
          return { lines: normalizeLines(data, query) };
        });
      });
      const lineId = (value: string) => {
        if (!/^\d{1,10}$/.test(value) || Number(value) <= 0 || Number(value) > 2147483647)
          throw new ApiError(400, 'INVALID_LINE', 'Linha inválida.');
        return String(Number(value));
      };
      api.get<{ Params: { lineId: string }; Querystring: { code?: string; destination?: string } }>(
        '/lines/:lineId/stops',
        async (request) => {
          const id = lineId(request.params.lineId);
          const { code, destination } = request.query;
          if (typeof code === 'string' && typeof destination === 'string') {
            const route = stopCatalog.routeStops(code, destination);
            if (route)
              return {
                ...route,
                schedules: scheduleFor(schedules, code, destination),
                coverage: 'scheduled',
                order: route.sequence ? 'itinerary' : 'unknown',
              } satisfies StopsResponse;
          }
          return stopsCache.get(id, async () => ({
            stops: normalizeStops(
              await upstream('/Parada/BuscarParadasPorLinha', { codigoLinha: id }),
            ).map((stop) => stopCatalog.enrichStop(stop)),
            coverage: 'monitored',
            order: 'unknown',
          }));
        },
      );
      api.get<{ Params: { lineId: string } }>('/lines/:lineId/predictions', async (request) => {
        const id = lineId(request.params.lineId);
        return predictionsCache.get(
          id,
          async () => {
            const response = normalizePredictions(
              await upstream('/Previsao/Linha', { codigoLinha: id }),
              new Date(),
            );
            return {
              ...response,
              predictions: response.predictions.map((prediction) =>
                stopCatalog.enrichPrediction(prediction),
              ),
            };
          },
          (previous) => ({ ...previous, stale: true }),
        );
      });
      api.post<{ Body: unknown }>('/feedback', { bodyLimit: 4096 }, async (request, reply) => {
        if (!isPredictionFeedbackSubmission(request.body))
          throw new ApiError(400, 'INVALID_FEEDBACK', 'Resposta de feedback inválida.');
        if (!feedbackStore)
          throw new ApiError(
            503,
            'FEEDBACK_UNAVAILABLE',
            'O envio de feedback está temporariamente indisponível.',
          );
        limitFeedback(request.ip);
        const record: PredictionFeedbackRecord = {
          ...request.body,
          respondedAt: new Date().toISOString(),
        };
        try {
          const result = await feedbackStore.create(record);
          return reply.code(result === 'created' ? 201 : 200).send({ accepted: true });
        } catch {
          app.log.warn({ route: '/feedback', code: 'FEEDBACK_STORAGE_ERROR' }, 'feedback_error');
          throw new ApiError(
            503,
            'FEEDBACK_UNAVAILABLE',
            'Não foi possível registrar agora. Tente novamente.',
          );
        }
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
