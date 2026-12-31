import type {
  ApiErrorResponse,
  LinesResponse,
  PredictionFeedbackSubmission,
  PredictionsResponse,
  StopsResponse,
  Line,
} from '../shared/contracts.js';

export class RequestError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as ApiErrorResponse | null;
    throw new RequestError(
      response.status,
      body?.error?.code ?? 'CONNECTION_ERROR',
      body?.error?.message ?? 'Não foi possível concluir a consulta.',
    );
  }
  return response.json() as Promise<T>;
}
export const searchLines = (query: string, signal?: AbortSignal) =>
  request<LinesResponse>('/api/lines?query=' + encodeURIComponent(query), { signal });
export const getStops = (line: Pick<Line, 'id' | 'code' | 'destination'>, signal?: AbortSignal) =>
  request<StopsResponse>(
    '/api/lines/' +
      encodeURIComponent(line.id) +
      '/stops?' +
      new URLSearchParams({ code: line.code, destination: line.destination }),
    { signal },
  );
export const getPredictions = (id: string, signal?: AbortSignal) =>
  request<PredictionsResponse>('/api/lines/' + encodeURIComponent(id) + '/predictions', {
    signal,
  });
export const submitPredictionFeedback = (feedback: PredictionFeedbackSubmission) =>
  request<{ accepted: boolean }>('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(feedback),
  });
