import { useEffect, useRef, useState } from 'react';
import type { Line, PredictionsResponse, Stop } from '../shared/contracts.js';
import { displayClock, remainingTime } from '../shared/time.js';
import { getPredictions, getStops, RequestError } from './api.js';
import { mergeStops, nextArrival, type RouteStop } from './route.js';

interface Props {
  line: Line;
  onBack: () => void;
  onRemoved: () => void;
}
interface ResultsData {
  stops: Stop[];
  predictions: PredictionsResponse | null;
  stopsFailed: boolean;
  predictionsFailed: boolean;
}

export function ArrivalDisplay({
  stop,
  now,
  predictions,
}: {
  stop: RouteStop;
  now: number;
  predictions: PredictionsResponse | null;
}) {
  const generated = predictions?.generatedAt ? Date.parse(predictions.generatedAt) : NaN;
  if (!Number.isFinite(generated))
    return <span className="secondary">Sem previsão no momento</span>;
  if (now - generated > 300_000) {
    const arrival = stop.arrivals[0];
    return arrival ? (
      <div>
        <span className="secondary">Previsão antiga</span>
        <span className="absolute-time">{displayClock(arrival.arrivalAt)}</span>
      </div>
    ) : (
      <span className="secondary">Sem previsão no momento</span>
    );
  }
  const arrival = nextArrival(stop.arrivals, now);
  const remaining = arrival ? remainingTime(arrival.arrivalAt, now) : null;
  if (!arrival || !remaining) return <span className="secondary">Sem previsão no momento</span>;
  return (
    <div className="arrival">
      <strong className="minutes">{remaining}</strong>
      <span className="absolute-time">{displayClock(arrival.arrivalAt)}</span>
    </div>
  );
}

export function Results({ line, onBack, onRemoved }: Props) {
  const [data, setData] = useState<ResultsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [now, setNow] = useState(Date.now);
  const title = useRef<HTMLHeadingElement>(null);
  const removed = useRef(onRemoved);

  useEffect(() => {
    title.current?.focus();
  }, []);
  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    Promise.allSettled([
      getStops(line.id, controller.signal),
      getPredictions(line.id, controller.signal),
    ]).then(([stops, predictions]) => {
      if (controller.signal.aborted) return;
      if (
        [stops, predictions].some(
          (result) =>
            result.status === 'rejected' &&
            result.reason instanceof RequestError &&
            result.reason.code === 'LINE_NOT_FOUND',
        )
      ) {
        removed.current();
        return;
      }
      setData({
        stops: stops.status === 'fulfilled' ? stops.value.stops : [],
        predictions: predictions.status === 'fulfilled' ? predictions.value : null,
        stopsFailed: stops.status === 'rejected',
        predictionsFailed: predictions.status === 'rejected',
      });
      setNow(Date.now());
      setLoading(false);
    });
    return () => controller.abort();
  }, [line.id, attempt]);

  function retry() {
    setLoading(true);
    setAttempt((n) => n + 1);
  }

  const stops = mergeStops(data?.stops ?? [], data?.predictions?.predictions ?? []);
  const failed = !!(data?.stopsFailed || data?.predictionsFailed);
  const reference = data?.predictions?.generatedAt;
  const outdated = !!reference && (data.predictions?.stale || now - Date.parse(reference) > 90_000);
  return (
    <main className="results-page">
      <header className="results-header">
        <button className="back" onClick={onBack}>
          <span aria-hidden="true">←</span> Voltar
        </button>
        <span className="secondary">Rastreamento de ônibus</span>
      </header>
      <div className="results-layout">
        <section className="line-summary" aria-labelledby="line-title">
          <span className="secondary">Linha</span>
          <h1 id="line-title" tabIndex={-1} ref={title}>
            {line.code}
          </h1>
          <span className="secondary">Sentido</span>
          <p className="line-destination">
            {line.destination}
            {line.circular ? ' · Circular' : ''}
          </p>
          {reference && (
            <p className="secondary">
              {outdated ? 'Dados desatualizados. ' : ''}Última atualização às{' '}
              {displayClock(reference)}
            </p>
          )}
        </section>
        <section aria-labelledby="stops-title" className="stops-section">
          <h2 id="stops-title">Paradas monitoradas</h2>
          <p className="secondary">Previsão de chegada</p>
          <div role="status" aria-live="polite">
            {loading && <p>Buscando horários de chegada…</p>}
            {!loading && data && !failed && stops.length === 0 && (
              <p>Esta linha não possui paradas monitoradas disponíveis.</p>
            )}
            {failed && (
              <p>
                {data?.stopsFailed && data.predictionsFailed
                  ? 'Não foi possível carregar as paradas e previsões.'
                  : data?.stopsFailed
                    ? 'Não foi possível carregar todos os endereços.'
                    : 'Não foi possível carregar as previsões.'}
              </p>
            )}
          </div>
          {failed && (
            <button className="secondary-button" onClick={retry} disabled={loading}>
              Tentar novamente
            </button>
          )}
          <ul className="stop-list">
            {stops.map((stop) => (
              <li key={stop.id} className="stop-row">
                <div className="stop-info">
                  <strong>{stop.name}</strong>
                  <span className="secondary">{stop.address ?? 'Endereço indisponível'}</span>
                </div>
                <ArrivalDisplay stop={stop} now={now} predictions={data?.predictions ?? null} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
