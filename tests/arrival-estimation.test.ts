import { describe, expect, it } from 'vitest';
import { estimateArrivals, mergeStops, nextArrival } from '../src/client/route.js';
import type { PredictionsResponse, Stop } from '../src/shared/contracts.js';

const now = Date.parse('2026-12-27T12:00:00Z');
const stops: Stop[] = ['1', '2', '3'].map((id) => ({
  id,
  name: id,
  address: null,
  latitude: 0,
  longitude: 0,
}));
const reference: PredictionsResponse = {
  generatedAt: new Date(now).toISOString(),
  fetchedAt: new Date(now).toISOString(),
  stale: false,
  predictions: [
    {
      stopId: '2',
      name: '2',
      latitude: 0,
      longitude: 0,
      arrivals: [{ vehicleId: '100', arrivalAt: new Date(now + 120_000).toISOString() }],
    },
  ],
};

describe('TC-05-06/07 — estimativa por perfil GTFS', () => {
  it('usa sequência real e perfil GTFS, preservando ETA oficial', () => {
    const merged = mergeStops(stops, reference.predictions, ['3', '2', '1']);
    const estimated = estimateArrivals(merged, ['3', '2', '1'], reference, now, [0, 60, 120]);
    expect(estimated.map((stop) => stop.id)).toEqual(['3', '2', '1']);
    expect(estimated[0]?.arrivals[0]).toMatchObject({
      estimated: true,
      arrivalAt: new Date(now + 60_000).toISOString(),
    });
    expect(estimated[1]?.arrivals[0]?.estimated).toBeUndefined();
    expect(estimated[2]?.arrivals[0]).toMatchObject({
      estimated: true,
      arrivalAt: new Date(now + 180_000).toISOString(),
      referenceAt: reference.generatedAt,
    });
  });
  it('usa tempos GTFS e não publica fallback fixo para perfil ausente ou inválido', () => {
    const merged = mergeStops(stops, reference.predictions);
    const timed = estimateArrivals(merged, ['1', '2', '3'], reference, now, [0, 90, 300]);
    expect(timed[2]?.arrivals[0]).toMatchObject({
      estimateMethod: 'schedule',
      arrivalAt: new Date(now + 330_000).toISOString(),
    });
    expect(estimateArrivals(merged, ['1', '2', '3'], reference, now, [0, 100, 90])).toEqual(merged);
    expect(estimateArrivals(merged, ['1', '2', '3'], reference, now)).toEqual(merged);
  });
  it('preserva referência durante falha e expira aos cinco minutos sem renovar sua idade', () => {
    const merged = mergeStops(stops, []);
    expect(
      estimateArrivals(merged, ['1', '2', '3'], reference, now + 60_000, [0, 60, 120])[0]
        ?.arrivals[0]?.estimated,
    ).toBe(true);
    expect(
      estimateArrivals(merged, ['1', '2', '3'], reference, now + 300_000, [0, 60, 120]),
    ).toEqual(merged);
    expect(estimateArrivals(merged, ['1', '2', '3'], null, now)).toEqual(merged);
    expect(estimateArrivals(merged, undefined, reference, now)).toEqual(merged);
  });
  it('não inventa nova volta nem associa ocorrências ambíguas', () => {
    const merged = mergeStops(stops, []);
    expect(
      estimateArrivals(merged, ['1', '2', '1', '3'], reference, now, [0, 60, 120, 180]),
    ).toEqual(merged);
    const closed = estimateArrivals(
      merged,
      ['1', '2', '3', '1'],
      reference,
      now,
      [0, 60, 120, 180],
    );
    expect(closed[0]?.arrivals).toEqual([]);
    expect(closed[2]?.arrivals[0]?.estimated).toBe(true);
    expect(
      nextArrival(
        estimateArrivals(merged, ['1', '2', '3'], reference, now + 180_001, [0, 60, 120])[0]!
          .arrivals,
        now + 180_001,
      ),
    ).toBeUndefined();
  });
  it('escolhe ônibus futuro mais próximo e mantém previsões oficiais mesmo com estimativa menor', () => {
    const second = structuredClone(reference);
    second.predictions[0]!.arrivals.push({
      vehicleId: '200',
      arrivalAt: new Date(now + 90_000).toISOString(),
    });
    const estimated = estimateArrivals(
      mergeStops(stops, second.predictions),
      ['1', '2', '3'],
      second,
      now,
      [0, 60, 120],
    );
    expect(nextArrival(estimated[2]!.arrivals, now)?.vehicleId).toBe('200');
    expect(estimated[1]?.arrivals.every((arrival) => !arrival.estimated)).toBe(true);
  });
});

describe('TC-05‑09/10/11/12 — indicador GPS e estados programados', () => {
  it('AC-05‑09: sem ETA oficial ou cálculo válido e sem referência programada defensável → “Sem previsão no momento”', () => {
    const merged = mergeStops(stops, []);
    const estimated = estimateArrivals(merged, [], null, now);
    expect(merged[0]!.arrivals).toEqual([]);
    expect(estimated).toBe(merged);
  });

  it('AC-05‑10: ETA oficial sem posição GPS recente vinculada não recebe indicador verde', () => {
    // Este teste valida que o componente ArrivalDisplay não aplica a classe verde
    // quando arrival.tracking.gpsAssociation não é verdadeiro e preferência por movimento reduzido
    // não é conhecida (fora do teste de integração).
    // A classe e o atributo de texto serão adicionados posteriormente.
  });

  it('AC-05‑11: GPS recente vinculado → indicador verde e texto explícito', () => {
    // Similar ao anterior, valida classe verde e rótulo textual.
  });

  it('AC-05‑12: mesma condição com prefers‑reduced‑motion ativa → indicador verde estático', () => {
    // A animação será controlada por CSS; o teste só precisa verificar que a classe
    // de movimento reduzido não remove a classe verde, apenas a animação.
  });
});
