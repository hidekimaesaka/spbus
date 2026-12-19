export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export const invalidUpstream = () =>
  new ApiError(502, 'UPSTREAM_INVALID', 'Resposta inválida da SPTrans.');
export const unavailable = () =>
  new ApiError(503, 'UPSTREAM_UNAVAILABLE', 'Serviço da SPTrans indisponível. Tente novamente.');
export const limited = () =>
  new ApiError(429, 'RATE_LIMIT', 'Muitas consultas. Tente novamente em instantes.');
