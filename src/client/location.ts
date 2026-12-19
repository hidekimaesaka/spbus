import type { Stop } from '../shared/contracts.js';

export interface Location {
  latitude: number;
  longitude: number;
  accuracy: number;
}

function validCoordinates(latitude: number | null, longitude: number | null): boolean {
  return (
    latitude !== null &&
    longitude !== null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180
  );
}

export function distanceInMeters(
  origin: Pick<Location, 'latitude' | 'longitude'>,
  stop: Pick<Stop, 'latitude' | 'longitude'>,
): number | null {
  if (
    !validCoordinates(origin.latitude, origin.longitude) ||
    !validCoordinates(stop.latitude, stop.longitude)
  )
    return null;
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const lat1 = radians(origin.latitude);
  const lat2 = radians(stop.latitude!);
  const deltaLat = lat2 - lat1;
  const deltaLon = radians(stop.longitude! - origin.longitude);
  const a =
    Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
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
