import { useEffect, useRef, useState } from 'react';
import type { Line, PredictionsResponse } from '../shared/contracts.js';
import { displayClock, remainingTime } from '../shared/time.js';
import { mergeStops, nextArrival, type RouteStop } from './route.js';
import { formatDistance, nearestStop, requestLocation, type Location } from './location.js';
import { useRouteData } from './useRouteData.js';

interface Props {
  line: Line;
  onBack: () => void;
  onRemoved: () => void;
}

export function ArrivalDisplay({
  stop,
  now,
  predictions,
  failed = false,
}: {
  stop: RouteStop;
  now: number;
  predictions: PredictionsResponse | null;
  failed?: boolean;
}) {
  const generated = predictions?.generatedAt ? Date.parse(predictions.generatedAt) : NaN;
  const missing = failed && !predictions ? 'Previsão indisponível' : 'Sem previsão no momento';
  if (!Number.isFinite(generated)) return <span className="secondary">{missing}</span>;
  if (now - generated >= 300_000) {
    const arrival = stop.arrivals[0];
    return arrival ? (
      <div className="arrival">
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
  const { data, now, loading, retrying, retry } = useRouteData(line, onRemoved);
  const [location, setLocation] = useState<Location | null>(null);
  const [locationState, setLocationState] = useState<'idle' | 'loading' | 'success' | 'error'>(
    'idle',
  );
  const locationAttempt = useRef({ id: 0 });
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    title.current?.focus();
    const attempt = locationAttempt.current;
    return () => {
      attempt.id++;
    };
  }, []);

  function findLocation() {
    const attempt = ++locationAttempt.current.id;
    setLocationState('loading');
    requestLocation().then(
      (result) => {
        if (attempt !== locationAttempt.current.id) return;
        setLocation(result);
        setLocationState('success');
      },
      () => {
        if (attempt !== locationAttempt.current.id) return;
        setLocation(null);
        setLocationState('error');
      },
    );
  }

  const stops = mergeStops(data.stops, data.predictions?.predictions ?? []);
  const closest = location && data.stopsLoaded ? nearestStop(location, stops) : null;
  const fullCoverage = data.coverage === 'scheduled';
  const nearestLabel = fullCoverage ? 'Ponto mais próximo' : 'Ponto monitorado mais próximo';
  const failed = data.stopsFailed || data.predictionsFailed;
  const reference = data.predictions?.generatedAt;
  const outdated =
    !!reference &&
    (data.predictions?.stale || data.predictionsFailed || now - Date.parse(reference) >= 90_000);
  const recovery = failed || outdated || (!!data.predictions && !reference);
  const display = (stop: RouteStop) => (
    <ArrivalDisplay
      stop={stop}
      now={now}
      predictions={data.predictions}
      failed={data.predictionsFailed}
    />
  );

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
          {closest && (
            <section className="nearest-summary" aria-labelledby="nearest-title">
              <h2 id="nearest-title">{nearestLabel}</h2>
              {display(closest.stop)}
              <p className="nearest-name">{closest.stop.name}</p>
              {closest.stop.name !== closest.stop.address && (
                <p>{closest.stop.address ?? 'Endereço indisponível'}</p>
              )}
              <p className="secondary">
                Distância aproximada em linha reta: {formatDistance(closest.distance)}
              </p>
            </section>
          )}
          <button
            className="location-action"
            aria-disabled={locationState === 'loading'}
            onClick={() => {
              if (locationState !== 'loading') findLocation();
            }}
          >
            {locationState === 'loading'
              ? 'Buscando localização…'
              : location
                ? 'Atualizar localização'
                : 'Encontrar ponto mais próximo'}
          </button>
          <div role="status" aria-live="polite" className="location-status">
            {locationState === 'error' && (
              <p>Não foi possível acessar sua localização. Você pode tentar novamente.</p>
            )}
            {locationState === 'success' && location && location.accuracy > 100 && (
              <p>Sua localização é aproximada.</p>
            )}
            {locationState === 'success' && !closest && !loading && (
              <p>Ponto mais próximo indisponível.</p>
            )}
            {closest && (
              <span className="sr-only">
                {nearestLabel}: {closest.stop.name}.
              </span>
            )}
          </div>
          {reference ? (
            <p className="secondary">
              {outdated ? 'Dados desatualizados. ' : ''}Última atualização às{' '}
              {displayClock(reference)}
            </p>
          ) : (
            data.predictionsLoaded && (
              <p className="secondary">Horário de atualização indisponível.</p>
            )
          )}
        </section>
        <section aria-labelledby="stops-title" className="stops-section">
          <h2 id="stops-title">{fullCoverage ? 'Paradas da linha' : 'Paradas monitoradas'}</h2>
          <p className="secondary">
            {fullCoverage ? 'Previsões disponíveis nos pontos monitorados' : 'Previsão de chegada'}
          </p>
          {!fullCoverage && !loading && (
            <p className="secondary">
              Cobertura parcial: outras paradas podem estar mais próximas.
            </p>
          )}
          <div role="status" aria-live="polite">
            {loading && <p>Buscando horários de chegada…</p>}
            {!loading && !failed && stops.length === 0 && (
              <p>Esta linha não possui paradas monitoradas disponíveis.</p>
            )}
            {failed && (
              <p>
                {data.stopsFailed && data.predictionsFailed
                  ? 'Não foi possível carregar as paradas e previsões.'
                  : data.stopsFailed
                    ? 'Não foi possível carregar todos os endereços.'
                    : 'Não foi possível carregar as previsões.'}
              </p>
            )}
            {!failed && outdated && <p>Dados desatualizados. Tente atualizar novamente.</p>}
          </div>
          <button
            className="secondary-button refresh-action"
            aria-disabled={retrying || loading}
            onClick={() => {
              if (!retrying && !loading) retry();
            }}
          >
            {retrying ? 'Atualizando…' : recovery ? 'Tentar novamente' : 'Atualizar previsões'}
          </button>
          <ul className="stop-list">
            {stops.map((stop) => (
              <li
                key={stop.id}
                className={'stop-row' + (closest?.stop.id === stop.id ? ' nearest-row' : '')}
              >
                <div className="stop-info">
                  <strong>{stop.name}</strong>
                  {closest?.stop.id === stop.id && (
                    <span className="secondary">{nearestLabel}</span>
                  )}
                  {stop.name !== stop.address && (
                    <span className="secondary">{stop.address ?? 'Endereço indisponível'}</span>
                  )}
                </div>
                {display(stop)}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
