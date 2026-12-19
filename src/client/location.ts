import type { Stop } from '../shared/contracts.js';
import { distanceInMeters, validCoordinates } from '../shared/geo.js';
export { distanceInMeters } from '../shared/geo.js';

export interface Location {
  latitude: number;
  longitude: number;
  accuracy: number;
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
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  });
}
