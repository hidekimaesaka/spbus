import { describe, expect, it } from 'vitest';
import { distanceInMeters, formatDistance, nearestStop } from '../src/client/location.js';
import type { Stop } from '../src/shared/contracts.js';

const origin = { latitude: 0, longitude: 0, accuracy: 10 };
const stop = (id: string, latitude: number | null, longitude: number | null): Stop => ({
  id,
  name: id,
  address: null,
  latitude,
  longitude,
});
describe('TC-04 — distância aproximada', () => {
  it('Haversine em metros, coordenadas inválidas e unidades', () => {
    expect(distanceInMeters(origin, stop('1', 0, 1))).toBeCloseTo(111194.9, 1);
    expect(distanceInMeters(origin, stop('1', 0, 0))).toBe(0);
    expect(distanceInMeters(origin, stop('1', null, 0))).toBeNull();
    expect(distanceInMeters(origin, stop('1', 91, 0))).toBeNull();
    expect(formatDistance(5)).toBe('Menos de 10 m');
    expect(formatDistance(181)).toBe('180 m');
    expect(formatDistance(1240)).toBe('1,2 km');
  });
  it('empate por ID lexical e exclusão de inválidas', () => {
    const closest = nearestStop(origin, [
      stop('3', 0, 1),
      stop('2', 0, 0.001),
      stop('1', 0, -0.001),
      stop('0', null, 0),
    ]);
    expect(closest?.stop.id).toBe('1');
    expect(nearestStop(origin, [stop('0', null, null)])).toBeNull();
  });
});
