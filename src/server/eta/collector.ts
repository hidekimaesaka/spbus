import { createHash, randomUUID } from 'node:crypto';
import { ApiError } from '../errors.js';
import { parseObservationResponse, type Observation } from './observations.js';
import { ObservationArchive, type Manifest, type ResponseRecord } from './archive.js';

export interface CollectorClient {
  get(path: string, query: Record<string, string>): Promise<unknown>;
}
export interface CollectorConfig {
  lineId: string;
  intervalSeconds: number;
  startHour: number;
  endHour: number;
}
export const PILOT_CONFIG: CollectorConfig = {
  lineId: '33391',
  intervalSeconds: 60,
  startHour: 5,
  endHour: 24,
};
const saoPauloHour = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/Sao_Paulo',
  hour: '2-digit',
  hourCycle: 'h23',
});

export function inCollectionWindow(now: Date, config: CollectorConfig): boolean {
  const hour = Number(saoPauloHour.format(now));
  return hour >= config.startHour && hour < config.endHour;
}

export class ObservationCollector {
  readonly runId = randomUUID();
  private lastRunAt: number | null = null;
  constructor(
    private readonly client: CollectorClient,
    private readonly archive: Pick<ObservationArchive, 'append'>,
    readonly config: CollectorConfig = PILOT_CONFIG,
    private readonly now: () => Date = () => new Date(),
  ) {
    if (
      !/^\d{1,10}$/.test(config.lineId) ||
      config.intervalSeconds < 60 ||
      config.startHour < 0 ||
      config.endHour > 24 ||
      config.startHour >= config.endHour
    )
      throw new Error('INVALID_COLLECTOR_CONFIG');
  }

  async cycle(): Promise<Manifest | null> {
    const startedAt = this.now();
    if (!inCollectionWindow(startedAt, this.config)) return null;
    if (
      this.lastRunAt !== null &&
      startedAt.getTime() - this.lastRunAt < this.config.intervalSeconds * 1000
    )
      return null;
    this.lastRunAt = startedAt.getTime();
    const responses: Array<{ response: ResponseRecord; observations: Observation[] }> = [];
    for (const [operation, path] of [
      ['position', '/Posicao/Linha'],
      ['prediction', '/Previsao/Linha'],
    ] as const) {
      const requestedAt = this.now().toISOString();
      const responseId = createHash('sha256')
        .update(`${this.runId}|${operation}|${this.config.lineId}|${requestedAt}`)
        .digest('hex');
      const base = {
        type: 'response' as const,
        operation,
        lineId: this.config.lineId,
        requestedAt,
        responseId,
      };
      try {
        const data = await this.client.get(path, { codigoLinha: this.config.lineId });
        const receivedAt = this.now().toISOString();
        try {
          const parsed = parseObservationResponse(operation, this.config.lineId, data, receivedAt);
          responses.push({
            response: {
              ...base,
              receivedAt,
              generatedAt: parsed.generatedAt,
              sourceGeneration: parsed.sourceGeneration,
              status: parsed.empty ? 'empty' : parsed.observations.length === 0 ? 'invalid' : 'ok',
              observationCount: parsed.observations.length,
              rejectedCount: parsed.rejected,
            },
            observations: parsed.observations,
          });
        } catch {
          responses.push({
            response: {
              ...base,
              receivedAt,
              generatedAt: null,
              sourceGeneration: null,
              status: 'invalid',
              errorCode: 'INVALID_UPSTREAM_SHAPE',
              observationCount: 0,
              rejectedCount: 0,
            },
            observations: [],
          });
        }
      } catch (error) {
        responses.push({
          response: {
            ...base,
            receivedAt: this.now().toISOString(),
            generatedAt: null,
            sourceGeneration: null,
            status: 'error',
            errorCode: error instanceof ApiError ? error.code : 'UPSTREAM_ERROR',
            observationCount: 0,
            rejectedCount: 0,
          },
          observations: [],
        });
      }
    }
    return this.archive.append({
      runId: this.runId,
      startedAt: startedAt.toISOString(),
      endedAt: this.now().toISOString(),
      responses,
    });
  }
}
