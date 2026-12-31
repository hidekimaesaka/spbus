import { useEffect, useRef } from 'react';
import type { Line, PredictionsResponse } from '../shared/contracts.js';
import { displayClock, remainingTime } from '../shared/time.js';
import { mergeStops, estimateArrivals, nextArrival, type RouteStop } from './route.js';
import { formatDistance, nearestStop, type useLocationAccess } from './location.js';
import { useRouteData } from './useRouteData.js';
import { scheduleForStop } from './schedule.js';
import { TransitIcon } from './TransitIcon.js';
import { PredictionFeedback } from './PredictionFeedback.js';

interface Props {
  line: Line;
  onBack: () => void;
  onRemoved: () => void;
  locationAccess: ReturnType<typeof useLocationAccess>;
}

export function ArrivalDisplay({
  stop,
  now,
  predictions,
  scheduledArrival,
  failed = false,
  stale = false,
}: {
  stop: RouteStop;
  now: number;
  predictions: PredictionsResponse | null;
  /** ISO 8601 UTC time; if present, shows a gray scheduled time */
  scheduledArrival?: string;
  failed?: boolean;
  stale?: boolean;
}) {
  const arrival = nextArrival(stop.arrivals, now);
  const generated = Date.parse(arrival?.referenceAt ?? predictions?.generatedAt ?? '');
  const missing = failed && !predictions ? 'Previsão indisponível' : 'Sem previsão no momento';
  if (!Number.isFinite(generated)) {
    return scheduledArrival ? (
      <ScheduledDisplay arrival={scheduledArrival} now={now} missing={missing} />
    ) : (
      <span className="secondary">{missing}</span>
    );
  }
  if (stale || now - generated >= 90_000) {
    const arrival = stop.arrivals[0];
    return arrival ? (
      <div className="arrival">
        <span className="secondary">Previsão desatualizada</span>
        <span className="absolute-time">{displayClock(arrival.arrivalAt)}</span>
      </div>
    ) : scheduledArrival ? (
      <ScheduledDisplay arrival={scheduledArrival} now={now} missing={missing} />
    ) : (
      <span className="secondary">Sem previsão no momento</span>
    );
  }
  const remaining = arrival ? remainingTime(arrival.arrivalAt, now) : null;
  if (!arrival || !remaining) {
    return scheduledArrival ? (
      <ScheduledDisplay arrival={scheduledArrival} now={now} missing={missing} />
    ) : (
      <span className="secondary">{missing}</span>
    );
  }
  return (
    <div className={'arrival ' + (arrival.estimated ? 'estimated-arrival' : 'live-arrival')}>
      <strong className="minutes">{remaining}</strong>
      <span className="absolute-time">Chegada às {displayClock(arrival.arrivalAt)}</span>
      {arrival.tracking?.gpsAssociation &&
      now >= Date.parse(arrival.tracking.positionCapturedAt) &&
      now - Date.parse(arrival.tracking.positionCapturedAt) < 90_000 ? (
        <span className="gps-status">
          <span className="tracking-gps" aria-hidden="true" />
          <span>Rastreada por GPS</span>
        </span>
      ) : null}
      <span className="secondary">
        {arrival.estimated ? 'Estimativa por percurso · tempo programado' : 'Previsão SPTrans'}
      </span>
    </div>
  );
}

function ScheduledDisplay({
  arrival,
  now,
  missing,
}: {
  arrival: string;
  now: number;
  missing: string;
}) {
  const remaining = remainingTime(arrival, now);
  return remaining ? (
    <div className="arrival scheduled-arrival">
      <strong className="minutes">{displayClock(arrival)}</strong>
      <span className="absolute-time">Horário da programação</span>
      <span className="secondary">
        Horário aproximado da programação · sem confirmação em tempo real
      </span>
    </div>
  ) : (
    <span className="secondary">{missing}</span>
  );
}

export function Results({ line, onBack, onRemoved, locationAccess }: Props) {
  const { data, now, loading, retrying, retry } = useRouteData(line, onRemoved);
  const feedbackCandidate =
    data.feedbackCandidate?.lineId === line.id &&
    data.feedbackCandidate.direction === line.direction
      ? data.feedbackCandidate
      : null;
  const { location, status: locationState, findLocation } = locationAccess;
  const title = useRef<HTMLHeadingElement>(null);
  const locationSummary = useRef<HTMLElement>(null);
  const requestedLocation = useRef(false);
  useEffect(() => {
    if (locationState === 'loading' || !requestedLocation.current) return;
    requestedLocation.current = false;
    if (locationState === 'success') locationSummary.current?.focus();
  }, [locationState]);
  useEffect(() => {
    title.current?.focus();
  }, []);

  const stops = estimateArrivals(
    mergeStops(data.stops, data.predictions?.predictions ?? [], data.sequence),
    data.sequence,
    data.referencePredictions,
    now,
    data.travelSeconds,
  );
  const closest = location && data.stopsLoaded ? nearestStop(location, stops) : null;
  const fullCoverage = data.coverage === 'scheduled';
  const nearestLabel = fullCoverage ? 'Ponto mais próximo' : 'Ponto monitorado mais próximo';
  const failed = data.stopsFailed || data.predictionsFailed;
  const hasEstimates = stops.some((stop) => stop.arrivals.some((arrival) => arrival.estimated));
  const reference = hasEstimates
    ? data.referencePredictions?.generatedAt
    : data.predictions?.generatedAt;
  const outdated =
    !!reference &&
    (data.predictions?.stale || data.predictionsFailed || now - Date.parse(reference) >= 90_000);
  const recovery = failed || outdated || (!!data.predictions && !reference);
  const display = (stop: RouteStop) => (
    <ArrivalDisplay
      stop={stop}
      now={now}
      predictions={data.predictions}
      scheduledArrival={scheduleForStop(data.schedules ?? [], stop.id, now)}
      failed={data.predictionsFailed}
      stale={data.predictions?.stale}
    />
  );

  return (
    <main className="results-page">
      <header className="results-header">
        <button className="back" onClick={onBack}>
          <span aria-hidden="true">←</span> Voltar
        </button>
      </header>
      <div className="results-layout">
        <section className="line-summary" aria-labelledby="line-title">
          <h1 id="line-title" tabIndex={-1} ref={title}>
            {line.code}
          </h1>
          <p className="line-destination">
            Sentido {line.destination}
            {line.circular ? ' · Circular' : ''}
          </p>
          {data.circular && <p className="secondary">Itinerário circular completo.</p>}
          {closest && (
            <section className="nearest-summary" aria-labelledby="nearest-title">
              <h2 id="nearest-title">
                <TransitIcon name="pin" /> {nearestLabel}
              </h2>
              <p className="nearest-name">{closest.stop.name}</p>
              {display(closest.stop)}
              {closest.stop.name !== closest.stop.address && (
                <p>{closest.stop.address ?? 'Endereço indisponível'}</p>
              )}
            </section>
          )}
          <details className="location-details" open={!closest || undefined}>
            <summary ref={locationSummary}>Localização e distância</summary>
            <button
              className="location-action"
              aria-disabled={locationState === 'loading'}
              onClick={() => {
                if (locationState !== 'loading') {
                  requestedLocation.current = true;
                  findLocation();
                }
              }}
            >
              {locationState === 'loading'
                ? 'Buscando localização…'
                : location
                  ? 'Atualizar localização'
                  : 'Encontrar ponto mais próximo'}
            </button>
            {closest && (
              <p className="secondary">
                Distância aproximada em linha reta: {formatDistance(closest.distance)}
              </p>
            )}
          </details>
          <div role="status" aria-live="polite" className="location-status">
            {locationState === 'error' && (
              <p className="feedback-error">
                Não foi possível acessar sua localização. Você pode tentar novamente.
              </p>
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
          <h2 id="stops-title">
            <TransitIcon name="route" /> {fullCoverage ? 'Paradas da linha' : 'Paradas monitoradas'}
          </h2>
          {!fullCoverage && !loading && (
            <p className="secondary">
              Cobertura parcial: outras paradas podem estar mais próximas.
            </p>
          )}
          <div role="status" aria-live="polite">
            {loading && <p>Buscando horários de chegada…</p>}
            {!loading && !failed && stops.length === 0 && (
              <p>Não encontramos paradas cadastradas ou monitoradas para esta linha.</p>
            )}
            {failed && (
              <p className="feedback-error">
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
          <ul className={'stop-list' + (data.sequence?.length ? ' stop-list-ordered' : '')}>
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
                {feedbackCandidate?.stopId === stop.id && (
                  <PredictionFeedback context={feedbackCandidate} now={now} />
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
