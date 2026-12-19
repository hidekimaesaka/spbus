import type { Stop } from '../shared/contracts.js';
import { distanceInMeters, validCoordinates } from '../shared/geo.js';
import { useCallback, useEffect, useRef, useState } from 'react';
export { distanceInMeters } from '../shared/geo.js';

export interface Location {
  latitude: number;
  longitude: number;
  accuracy: number;
}

const LOCATION_PREFERENCE = 'spbus:use-location';

export function useLocationAccess(active: boolean) {
  const [location, setLocation] = useState<Location | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const pending = useRef(false);
  const findLocation = useCallback(() => {
    if (pending.current) return;
    pending.current = true;
    setStatus('loading');
    requestLocation().then(
      (result) => {
        pending.current = false;
        setLocation(result);
        setStatus('success');
        try {
          localStorage.setItem(LOCATION_PREFERENCE, 'true');
        } catch {
          /* Optional storage. */
        }
      },
      () => {
        pending.current = false;
        setLocation(null);
        setStatus('error');
        try {
          localStorage.removeItem(LOCATION_PREFERENCE);
        } catch {
          /* Optional storage. */
        }
      },
    );
  }, []);

  useEffect(() => {
    if (!active || status !== 'idle') return;
    let remembered = false;
    try {
      remembered = localStorage.getItem(LOCATION_PREFERENCE) === 'true';
    } catch {
      /* Optional storage. */
    }
    if (!remembered) return;
    let cancelled = false;
    void Promise.resolve().then(() => {
      if (!cancelled) findLocation();
    });
    return () => {
      cancelled = true;
    };
  }, [active, status, findLocation]);

  return { location, status, findLocation };
}

export function nearestStop<T extends Stop>(
  location: Location,
  stops: T[],
): { stop: T; distance: number } | null {
  let closest: { stop: T; distance: number } | null = null;
  for (const stop of stops) {
    const distance = distanceInMeters(location, stop);
    if (distance === null) continue;
    if (
      !closest ||
      distance < closest.distance ||
      (distance === closest.distance && stop.id < closest.stop.id)
    ) {
      closest = { stop, distance };
    }
  }
  return closest;
}

export function formatDistance(meters: number): string {
  if (meters < 10) return 'Menos de 10 m';
  if (meters < 1000) return `${Math.round(meters / 10) * 10} m`;
  return `${(meters / 1000).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} km`;
}

export function requestLocation(): Promise<Location> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Localização indisponível.'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (
          !validCoordinates(coords.latitude, coords.longitude) ||
          !Number.isFinite(coords.accuracy) ||
          coords.accuracy < 0
        ) {
          reject(new Error('Localização inválida.'));
          return;
        }
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
        });
      },
      () => reject(new Error('Não foi possível acessar sua localização.')),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 0 },
    );
  });
}
