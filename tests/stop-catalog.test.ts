import { describe, expect, it } from 'vitest';
import { StopCatalog, loadStopCatalog } from '../src/server/stop-catalog.js';
import { loadPatternSnapshot, patternReference } from '../src/server/route-patterns.js';
import { createHash } from 'node:crypto';
import { buildApp } from '../src/server/app.js';
import { mergeStops } from '../src/client/route.js';
import type { Stop, StopPrediction } from '../src/shared/contracts.js';

const stop: Stop = {
  id: '90015086',
  name: 'Parada 90015086',
  address: null,
  latitude: -23.527738,
  longitude: -46.631623,
};
const prediction: StopPrediction = {
  stopId: stop.id,
  name: stop.name,
  latitude: stop.latitude,
  longitude: stop.longitude,
  arrivals: [],
};
const catalog = new StopCatalog([['90015086', 'Av. Santos Dumont, 87', -23.527738, -46.631623]]);

describe('GTFS — enriquecimento de paradas monitoradas', () => {
  it('TC-07-02: carrega a geometria versionada junto do cadastro', () => {
    const snapshot = loadPatternSnapshot('data/sptrans-stops.json');
    expect(snapshot?.schemaVersion).toBe(1);
    expect(snapshot?.patterns.length).toBeGreaterThan(2_000);
    expect(snapshot?.patterns[0]?.occurrences[0]?.[0]).toBeTypeOf('number');
    expect(loadPatternSnapshot('/nonexistent/catalog.json')).toBeUndefined();
    const source = 'a'.repeat(64);
    const data = Buffer.from('fixture');
    const hash = createHash('sha256').update(data).digest('hex');
    const name = `sptrans-patterns-${source}-${hash}.json.gz`;
    expect(patternReference(name, source, data)).toBe(true);
    expect(patternReference(name, source, Buffer.from('changed'))).toBe(false);
    expect(patternReference(`sptrans-patterns-${source}.json.gz`, source, data)).toBe(true);
  });
  it('preenche endereço e nome de fallback somente com ID e localização compatíveis', () => {
    expect(catalog.enrichStop(stop)).toEqual({
      ...stop,
      name: 'Av. Santos Dumont, 87',
      address: 'Av. Santos Dumont, 87',
    });
    expect(catalog.enrichPrediction(prediction)).toEqual({
      ...prediction,
      name: 'Av. Santos Dumont, 87',
      address: 'Av. Santos Dumont, 87',
    });
    const mismatch = { ...stop, latitude: -23.6 };
    expect(catalog.enrichStop(mismatch)).toEqual(mismatch);
    expect(catalog.enrichStop({ ...stop, id: '1234' }).address).toBeNull();
    expect(catalog.enrichStop({ ...stop, latitude: null }).address).toBeNull();
  });
  it('preserva nome e endereço do Olho Vivo e descarta IDs ambíguos', () => {
    const current = { ...stop, name: 'Parada Santos Dumont', address: 'Endereço Olho Vivo' };
    expect(catalog.enrichStop(current)).toEqual(current);
    expect(
      catalog.enrichPrediction({ ...prediction, name: 'Nome oficial', address: 'Endereço atual' }),
    ).toMatchObject({ name: 'Nome oficial', address: 'Endereço atual' });
    const ambiguous = new StopCatalog([
      ['90015086', 'Av. Santos Dumont, 87', -23.527738, -46.631623],
      ['90015086', 'Outro lugar', -23.527738, -46.631623],
    ]);
    expect(ambiguous.enrichStop(stop)).toEqual(stop);
    expect(loadStopCatalog('/nonexistent/spbus-catalog.json').enrichStop(stop)).toEqual(stop);
  });
  it('mantém endereço das previsões quando catálogo Olho Vivo está vazio, ou complementa parada existente', () => {
    const enriched = catalog.enrichPrediction(prediction);
    expect(mergeStops([], [enriched])[0]).toMatchObject({
      id: stop.id,
      address: 'Av. Santos Dumont, 87',
      name: 'Av. Santos Dumont, 87',
    });
    expect(mergeStops([stop], [enriched])[0]).toMatchObject({
      address: 'Av. Santos Dumont, 87',
      name: 'Av. Santos Dumont, 87',
    });
    expect(mergeStops([{ ...stop, address: 'Original' }], [enriched])[0]?.address).toBe('Original');
  });
  it('snapshot real resolve exemplos dos dois sentidos sem alterar previsões', async () => {
    const rows = [
      { cp: 90015086, np: '', py: -23.527738, px: -46.631623, vs: [] },
      { cp: 1502886, np: '', py: -23.627932, px: -46.66177, vs: [] },
    ];
    const app = await buildApp({
      client: {
        get: async (path, query) =>
          path.includes('Parada')
            ? []
            : { hr: '03:10', ps: query.codigoLinha === '623' ? [rows[0]] : [rows[1]] },
      },
      stopCatalog: loadStopCatalog(),
    });
    try {
      for (const [id, address] of [
        ['623', 'Av. Santos Dumont, 87'],
        ['33391', 'Av. Washington Luiz, 6372'],
      ] as const) {
        const stops = await app.inject('/api/lines/' + id + '/stops');
        expect(stops.json().stops).toEqual([]);
        const result = await app.inject('/api/lines/' + id + '/predictions');
        expect(result.statusCode).toBe(200);
        expect(result.json().predictions[0]).toMatchObject({ address, arrivals: [] });
        expect(result.json().predictions).toHaveLength(1);
      }
    } finally {
      await app.close();
    }
  });
  it('TC-04-01/03: retorna todas as paradas do destino selecionado mesmo sem consulta Olho Vivo', async () => {
    const app = await buildApp({
      client: { get: async () => [] },
      stopCatalog: loadStopCatalog(),
    });
    try {
      const jabaquara = await app.inject(
        '/api/lines/623/stops?code=175T-10&destination=METRO+JABAQUARA',
      );
      const santana = await app.inject(
        '/api/lines/33391/stops?code=175T-10&destination=METRO+SANTANA',
      );
      expect(jabaquara.json()).toMatchObject({ coverage: 'scheduled', order: 'itinerary' });
      expect(new Set(jabaquara.json().sequence).size).toBe(jabaquara.json().stops.length);
      expect(jabaquara.json().stops.length).toBeGreaterThan(1);
      expect(santana.json().stops.length).toBeGreaterThan(1);
      expect(jabaquara.json().stops.map((item: Stop) => item.id)).toContain('90015086');
      expect(santana.json().stops.map((item: Stop) => item.id)).toContain('1502886');
      const paddedCode = await app.inject(
        '/api/lines/2506/stops?code=8000-01&destination=PCA.+RAMOS+DE+AZEVEDO',
      );
      expect(paddedCode.json()).toMatchObject({ coverage: 'scheduled' });
      expect(paddedCode.json().stops.length).toBeGreaterThan(1);
      const lauzane = await app.inject(
        '/api/lines/35032/stops?code=2030-10&destination=LAUZANE+PAULISTA',
      );
      const circularSantana = await app.inject(
        '/api/lines/2264/stops?code=2030-10&destination=METRO+SANTANA',
      );
      expect(lauzane.json()).toMatchObject({ coverage: 'scheduled', circular: true });
      expect(lauzane.json().stops.length).toBeGreaterThan(1);
      expect(circularSantana.json()).toEqual(lauzane.json());
      const fallback = await app.inject(
        '/api/lines/623/stops?code=175T-10&destination=DESCONHECIDO',
      );
      expect(fallback.json()).toMatchObject({ coverage: 'monitored', stops: [] });
    } finally {
      await app.close();
    }
  });
  it('preserva snapshots legados e descarta perfil temporal inválido sem perder cadastro', () => {
    const rows: [string, string, number, number][] = [
      ['1', 'A', 0, 0],
      ['2', 'B', 0, 1],
    ];
    const legacy = new StopCatalog(rows, [['X', 'C', ['1', '2']]]);
    expect(legacy.routeStops('X', 'C')?.sequence).toBeUndefined();
    expect(legacy.routeStops('X', 'C')?.stops).toHaveLength(2);
    const malformed = new StopCatalog(rows, [['X', 'C', ['1', '2'], false, ['1', '2'], [0, -1]]]);
    expect(malformed.routeStops('X', 'C')?.sequence).toEqual(['1', '2']);
    expect(malformed.routeStops('X', 'C')?.travelSeconds).toBeUndefined();
  });
  it('não mistura direções quando o destino normalizado é ambíguo', () => {
    const ambiguous = new StopCatalog(
      [
        ['1', 'Rua A', 0, 0],
        ['2', 'Rua B', 0, 1],
      ],
      [
        ['175T-10', 'Metrô', ['1']],
        ['175T-10', 'METRO', ['2']],
      ],
    );
    expect(ambiguous.routeStops('175T-10', 'Metrô')).toBeUndefined();
  });
});
