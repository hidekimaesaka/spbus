import { useEffect, useRef, useState } from 'react';
import type {
  Line,
  PredictionFeedbackContext,
  PredictionsResponse,
  Stop,
  StopsResponse,
} from '../shared/contracts.js';
import { getPredictions, getStops, RequestError } from './api.js';
import { feedbackContextFor } from './feedback-context.js';

export const REFRESH_INTERVAL = 30_000;

interface RouteData {
  stops: Stop[];
  coverage: StopsResponse['coverage'];
  circular: boolean;
  sequence?: string[];
  travelSeconds?: number[];
  schedules?: StopsResponse['schedules'];
  predictions: PredictionsResponse | null;
  referencePredictions: PredictionsResponse | null;
  feedbackCandidate: PredictionFeedbackContext | null;
  stopsLoaded: boolean;
  predictionsLoaded: boolean;
  stopsFailed: boolean;
  predictionsFailed: boolean;
}

const initial: RouteData = {
  stops: [],
  coverage: 'monitored',
  circular: false,
  predictions: null,
  referencePredictions: null,
  feedbackCandidate: null,
  stopsLoaded: false,
  predictionsLoaded: false,
  stopsFailed: false,
  predictionsFailed: false,
};

function removed(error: unknown) {
  return error instanceof RequestError && error.code === 'LINE_NOT_FOUND';
}

export function useRouteData(line: Line, onRemoved: () => void) {
  const { id: lineId, code, destination, direction } = line;
  const [data, setData] = useState<RouteData>(initial);
  const [loading, setLoading] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [now, setNow] = useState(Date.now);
  const retryAction = useRef<() => void>(() => {});
  const onRemovedRef = useRef(onRemoved);

  useEffect(() => {
    onRemovedRef.current = onRemoved;
  }, [onRemoved]);

  useEffect(() => {
    let disposed = false;
    let catalog: AbortController | null = null;
    let predictions: AbortController | null = null;
    let lastAttempt = -Infinity;
    let timer: number | undefined;

    function loadCatalog() {
      if (catalog) return;
      const controller = new AbortController();
      catalog = controller;
      getStops({ id: lineId, code, destination }, controller.signal)
        .then(
          (response) => {
            if (disposed || controller.signal.aborted) return;
            setData((previous) => ({
              ...previous,
              stops: response.stops,
              coverage: response.coverage,
              circular: response.circular === true,
              sequence: response.sequence,
              travelSeconds: response.travelSeconds,
              schedules: response.schedules,
              stopsLoaded: true,
              stopsFailed: false,
            }));
          },
          (error: unknown) => {
            if (disposed || controller.signal.aborted) return;
            if (removed(error)) {
              onRemovedRef.current();
              return;
            }
            setData((previous) => ({ ...previous, stopsFailed: true, stopsLoaded: true }));
          },
        )
        .finally(() => {
          if (!disposed && catalog === controller) {
            catalog = null;
            if (!predictions) setRetrying(false);
          }
        });
    }

    function loadPredictions() {
      if (document.hidden || predictions) return;
      const controller = new AbortController();
      predictions = controller;
      lastAttempt = Date.now();
      getPredictions(lineId, controller.signal)
        .then(
          (response) => {
            if (disposed || controller.signal.aborted) return;
            setData((previous) => ({
              ...previous,
              predictions: response,
              feedbackCandidate:
                previous.feedbackCandidate?.lineId === lineId &&
                previous.feedbackCandidate.direction === direction
                  ? previous.feedbackCandidate
                  : feedbackContextFor({ id: lineId, code, direction }, response, Date.now()),
              referencePredictions:
                response.generatedAt && response.predictions.some((stop) => stop.arrivals.length)
                  ? response
                  : previous.referencePredictions,
              predictionsLoaded: true,
              predictionsFailed: false,
            }));
          },
          (error: unknown) => {
            if (disposed || controller.signal.aborted) return;
            if (removed(error)) {
              onRemovedRef.current();
              return;
            }
            setData((previous) => ({
              ...previous,
              predictionsLoaded: true,
              predictionsFailed: true,
            }));
          },
        )
        .finally(() => {
          if (!disposed && predictions === controller) {
            predictions = null;
            setLoading(false);
            setNow(Date.now());
            if (!catalog) setRetrying(false);
          }
        });
    }

    function visibilityChanged() {
      if (timer !== undefined) window.clearInterval(timer);
      timer = undefined;
      if (document.hidden) {
        if (predictions) {
          predictions.abort();
          lastAttempt = -Infinity;
        }
        predictions = null;
        setRetrying(false);
        return;
      }
      setNow(Date.now());
      if (Date.now() - lastAttempt >= REFRESH_INTERVAL) loadPredictions();
      timer = window.setInterval(() => {
        setNow(Date.now());
        if (Date.now() - lastAttempt >= REFRESH_INTERVAL) loadPredictions();
      }, 1000);
    }

    retryAction.current = () => {
      setRetrying(true);
      loadCatalog();
      loadPredictions();
    };
    loadCatalog();
    loadPredictions();
    visibilityChanged();
    document.addEventListener('visibilitychange', visibilityChanged);
    return () => {
      disposed = true;
      catalog?.abort();
      predictions?.abort();
      if (timer !== undefined) window.clearInterval(timer);
      document.removeEventListener('visibilitychange', visibilityChanged);
      retryAction.current = () => {};
    };
  }, [lineId, code, destination, direction]);

  return {
    data,
    now,
    loading: loading || !data.stopsLoaded,
    retrying,
    retry: () => retryAction.current(),
  };
}
