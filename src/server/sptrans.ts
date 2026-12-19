import { ApiError, invalidUpstream, limited, unavailable } from './errors.js';

type Fetch = typeof fetch;
interface Options {
  token: string;
  fetch?: Fetch;
  baseUrl?: string;
  timeoutMs?: number;
  maxConcurrent?: number;
  maxPerMinute?: number;
}
const BASE = 'https://api.olhovivo.sptrans.com.br/v2.1';
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export class SptransClient {
  private cookie: string | null = null;
  private authentication: Promise<string> | null = null;
  private active = 0;
  private calls: number[] = [];
  private blockedUntil = 0;
  private failureCount = 0;
  private readonly fetcher: Fetch;
  private readonly base: string;
  private readonly timeout: number;
  private readonly maxConcurrent: number;
  private readonly maxPerMinute: number;

  constructor(private options: Options) {
    this.fetcher = options.fetch ?? fetch;
    this.base = options.baseUrl ?? BASE;
    this.timeout = options.timeoutMs ?? 8000;
    this.maxConcurrent = options.maxConcurrent ?? 5;
    this.maxPerMinute = options.maxPerMinute ?? 120;
  }

  private async request(
    path: string,
    query: Record<string, string>,
    method: 'GET' | 'POST',
    cookie?: string,
  ) {
    const url = new URL(this.base + path);
    for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
    for (let attempt = 0; attempt < 2; attempt++) {
      const now = Date.now();
      if (this.blockedUntil > now) {
        if (attempt === 1 && this.blockedUntil - now <= 8000) await sleep(this.blockedUntil - now);
        else throw unavailable();
      }
      const start = Date.now();
      this.calls = this.calls.filter((at) => start - at < 60_000);
      if (this.calls.length >= this.maxPerMinute) throw limited();
      if (this.active >= this.maxConcurrent) throw unavailable();
      this.calls.push(start);
      this.active++;
      let retryAfter = 0;
      let error: ApiError = unavailable();
      try {
        const headers: Record<string, string> = {
          Accept: 'application/json',
          'User-Agent': 'spbus/0.1',
        };
        if (cookie) headers.Cookie = cookie;
        const response = await this.fetcher(url, {
          method,
          headers,
          redirect: 'error',
          signal: AbortSignal.timeout(this.timeout),
          ...(method === 'POST' ? { body: '' } : {}),
        });
        if (response.status === 429 || response.status >= 500) {
          const raw = response.headers.get('retry-after');
          if (raw)
            retryAfter = /^\d+$/.test(raw)
              ? Number(raw) * 1000
              : Math.max(0, Date.parse(raw) - Date.now()) || 0;
          await response.body?.cancel();
        } else if (!response.ok) {
          await response.body?.cancel();
          if (response.status === 401 || response.status === 403)
            throw new ApiError(503, 'UPSTREAM_AUTH', 'Sessão da SPTrans indisponível.');
          throw invalidUpstream();
        } else {
          let data: unknown;
          try {
            data = await response.json();
          } catch (e) {
            if (e instanceof Error && ['AbortError', 'TimeoutError'].includes(e.name)) throw e;
            throw invalidUpstream();
          }
          if (Date.now() >= this.blockedUntil) {
            this.failureCount = 0;
            this.blockedUntil = 0;
          }
          return { data, headers: response.headers };
        }
      } catch (cause) {
        if (cause instanceof ApiError) throw cause;
        if (cause instanceof Error && ['AbortError', 'TimeoutError'].includes(cause.name)) {
          error = new ApiError(
            504,
            'UPSTREAM_TIMEOUT',
            'A SPTrans demorou para responder. Tente novamente.',
          );
        }
      } finally {
        this.active--;
      }
      const backoff =
        Math.min(120_000, 250 * 2 ** Math.min(this.failureCount++, 9)) +
        Math.floor(Math.random() * 100);
      this.blockedUntil = Math.max(
        this.blockedUntil,
        Date.now() + Math.max(retryAfter, Math.min(120_000, backoff)),
      );
      if (attempt === 1 || retryAfter > 8000) throw error;
    }
    throw unavailable();
  }

  private authenticate(): Promise<string> {
    if (this.cookie) return Promise.resolve(this.cookie);
    if (this.authentication) return this.authentication;
    if (!this.options.token) return Promise.reject(unavailable());
    this.authentication = this.request('/Login/Autenticar', { token: this.options.token }, 'POST')
      .then(({ data, headers }) => {
        if (data !== true)
          throw new ApiError(503, 'UPSTREAM_AUTH', 'Autenticação da SPTrans indisponível.');
        const session = headers
          .getSetCookie()
          .map((value) => value.split(';')[0])
          .find((value) => value?.startsWith('apiCredentials='));
        if (!session) throw invalidUpstream();
        this.cookie = session;
        return session;
      })
      .finally(() => {
        this.authentication = null;
      });
    return this.authentication;
  }

  async get(path: string, query: Record<string, string>): Promise<unknown> {
    const cookie = await this.authenticate();
    try {
      return (await this.request(path, query, 'GET', cookie)).data;
    } catch (error) {
      if (!(error instanceof ApiError) || error.code !== 'UPSTREAM_AUTH') throw error;
      if (this.cookie === cookie) this.cookie = null;
      const renewed = await this.authenticate();
      return (await this.request(path, query, 'GET', renewed)).data;
    }
  }
}
