interface Coordinates {
  latitude: number | null;
  longitude: number | null;
}

export function validCoordinates(latitude: number | null, longitude: number | null): boolean {
  return (
    latitude !== null &&
    longitude !== null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180
  );
}

export function distanceInMeters(origin: Coordinates, stop: Coordinates): number | null {
  if (
    !validCoordinates(origin.latitude, origin.longitude) ||
    !validCoordinates(stop.latitude, stop.longitude)
  )
    return null;
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const lat1 = radians(origin.latitude!);
  const lat2 = radians(stop.latitude!);
  const deltaLat = lat2 - lat1;
  const deltaLon = radians(stop.longitude! - origin.longitude!);
  const a =
    Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  return 2 * 6_371_000 * Math.asin(Math.sqrt(Math.min(1, Math.max(0, a))));
}
