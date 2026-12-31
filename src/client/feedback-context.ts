import type { Line, PredictionFeedbackContext, PredictionsResponse } from '../shared/contracts.js';

const MAX_LOOKAHEAD_MS = 5 * 60_000;
const MAX_OVERDUE_MS = 2 * 60_000;
const MAX_SOURCE_AGE_MS = 90_000;

export function feedbackContextFor(
  line: Pick<Line, 'id' | 'code' | 'direction'>,
  response: PredictionsResponse,
  now: number,
): PredictionFeedbackContext | null {
  const generatedAt = Date.parse(response.generatedAt ?? '');
  const fetchedAt = Date.parse(response.fetchedAt);
  if (
    response.stale ||
    !Number.isFinite(generatedAt) ||
    !Number.isFinite(fetchedAt) ||
    generatedAt > now + 60_000 ||
    now - generatedAt >= MAX_SOURCE_AGE_MS
  )
    return null;

  const options = response.predictions.flatMap((stop) =>
    stop.arrivals.flatMap((arrival) => {
      const predictedAt = Date.parse(arrival.arrivalAt);
      if (
        !Number.isFinite(predictedAt) ||
        predictedAt < now - MAX_OVERDUE_MS ||
        predictedAt > now + MAX_LOOKAHEAD_MS
      )
        return [];
      return [
        {
          stopId: stop.stopId,
          vehicleId: arrival.vehicleId,
          predictedAt,
        },
      ];
    }),
  );
  const first = options.sort((a, b) => a.predictedAt - b.predictedAt)[0];
  if (!first) return null;
  return {
    lineId: line.id,
    lineCode: line.code,
    direction: line.direction,
    stopId: first.stopId,
    vehicleId: first.vehicleId,
    predictedAt: new Date(first.predictedAt).toISOString(),
    predictionGeneratedAt: new Date(generatedAt).toISOString(),
    predictionFetchedAt: new Date(fetchedAt).toISOString(),
    source: 'sptrans',
  };
}
