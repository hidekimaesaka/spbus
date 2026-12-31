import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const line = {
  id: '623',
  code: '175T-10',
  direction: 1,
  destination: 'Metrô Jabaquara',
  circular: false,
};
const other = { ...line, id: '33391', direction: 2, destination: 'Metrô Santana' };
const stops = [
  { id: '1', name: 'Parada Alfa', address: 'Rua A, 100', latitude: -23.55, longitude: -46.63 },
  { id: '2', name: 'Parada Beta', address: null, latitude: -23.56, longitude: -46.64 },
];
function response(now = Date.now()) {
  return {
    generatedAt: new Date(now).toISOString(),
    fetchedAt: new Date(now).toISOString(),
    stale: false,
    predictions: [
      {
        stopId: '1',
        name: 'Parada Alfa',
        latitude: -23.55,
        longitude: -46.63,
        arrivals: [{ vehicleId: '100', arrivalAt: new Date(now + 6 * 60_000).toISOString() }],
      },
    ],
  };
}
async function mockApi(page: Page) {
  let failSearch = false;
  let failPredictions = false;
  let predictionCalls = 0;
  await page.route('**/api/lines?*', (route) =>
    failSearch
      ? route.fulfill({
          status: 503,
          json: { error: { code: 'UPSTREAM_UNAVAILABLE', message: 'Falha' } },
        })
      : route.fulfill({ json: { lines: [line, other] } }),
  );
  await page.route('**/api/lines/*/stops?*', (route) =>
    route.fulfill({ json: { stops, coverage: 'monitored', order: 'unknown' } }),
  );
  await page.route('**/api/lines/*/predictions', (route) => {
    predictionCalls++;
    return failPredictions
      ? route.fulfill({
          status: 503,
          json: { error: { code: 'UPSTREAM_UNAVAILABLE', message: 'Falha' } },
        })
      : route.fulfill({ json: response() });
  });
  return {
    setSearchFailure: (value: boolean) => {
      failSearch = value;
    },
    setPredictionFailure: (value: boolean) => {
      failPredictions = value;
    },
    calls: () => predictionCalls,
  };
}
async function openSearch(page: Page) {
  await page.addInitScript(() => {
    if (!localStorage.getItem('spbus:profile')) {
      localStorage.setItem('spbus:profile', JSON.stringify({ step: 'done', favorites: [] }));
    }
  });
  await page.goto('/');
  const announcement = page.getByRole('dialog', { name: 'Atualização do SPBus' });
  await expect(announcement).toBeVisible();
  await announcement.getByRole('button', { name: 'Entendi' }).click();
  await page.getByRole('button', { name: 'Pesquisar outra linha' }).click();
}

test('TC-08: comunicado aparece uma vez, recebe foco e salva “Entendi”', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    localStorage.setItem('spbus:profile', JSON.stringify({ step: 'done', favorites: [] }));
  });
  await page.goto('/');
  const announcement = page.getByRole('dialog', { name: 'Atualização do SPBus' });
  await expect(announcement).toBeVisible();
  await expect(announcement.getByRole('button', { name: 'Entendi' })).toBeFocused();
  expect(await announcement.evaluate((element) => getComputedStyle(element).animationName)).toBe(
    'none',
  );
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await announcement.getByRole('button', { name: 'Entendi' }).click();
  expect(
    await page.evaluate(() => localStorage.getItem('spbus:announcement:feedback-2026-12-31')),
  ).toBe('seen');
  await page.reload();
  await expect(page.getByRole('dialog', { name: 'Atualização do SPBus' })).toHaveCount(0);
});
async function select(page: Page) {
  await page.getByRole('combobox').fill('175');
  await page.getByRole('option', { name: /Jabaquara/ }).click();
  await expect(page.getByRole('heading', { name: '175T-10' })).toBeVisible();
  await expect(page.getByText('Parada Alfa', { exact: true })).toBeVisible();
}

test('TC-01/02/03/04/05/06: busca, seleção, previsão, localização e restauração', async ({
  page,
  context,
}) => {
  await mockApi(page);
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: -23.55, longitude: -46.63, accuracy: 20 });
  await page.addInitScript(() => {
    const getCurrentPosition = navigator.geolocation.getCurrentPosition.bind(navigator.geolocation);
    navigator.geolocation.getCurrentPosition = (...args) => {
      sessionStorage.setItem(
        'locationRequests',
        String(Number(sessionStorage.getItem('locationRequests') ?? '0') + 1),
      );
      return getCurrentPosition(...args);
    };
  });
  await openSearch(page);
  await expect(page.getByRole('heading', { name: 'Qual ônibus você procura?' })).toBeFocused();
  await select(page);
  await page.getByRole('button', { name: 'Encontrar ponto mais próximo' }).click();
  const nearest = page.getByRole('region', { name: 'Ponto monitorado mais próximo' });
  await expect(nearest).toContainText('Parada Alfa');
  await expect(nearest).toContainText('6 min');
  await page.getByText('Localização e distância', { exact: true }).click();
  await expect(page.getByText(/Distância aproximada em linha reta: Menos de 10 m/)).toBeVisible();
  await expect(page.getByText('Sem previsão no momento')).toBeVisible();
  await page.getByRole('button', { name: 'Voltar' }).click();
  await page.getByRole('button', { name: 'Adicionar favorita' }).click();
  await page.getByRole('combobox').fill('175');
  await page.getByRole('option', { name: /Santana/ }).click();
  await page.getByRole('button', { name: /^175T-10.*Santana/ }).click();
  await expect(nearest).toContainText('Parada Alfa');
  expect(await page.evaluate(() => sessionStorage.getItem('locationRequests'))).toBe('1');
  expect(await page.evaluate(() => localStorage.getItem('spbus:use-location'))).toBe('true');
  await page.reload();
  await page.getByRole('button', { name: /^175T-10.*Santana/ }).click();
  await expect(page.getByRole('heading', { name: '175T-10' })).toBeVisible();
  await expect(nearest).toContainText('Parada Alfa');
  await page.getByText('Localização e distância', { exact: true }).click();
  await expect(page.getByRole('button', { name: 'Atualizar localização' })).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem('locationRequests'))).toBe('2');
  await page.getByRole('button', { name: 'Voltar' }).click();
  await expect(page.getByRole('heading', { name: 'Minhas linhas' })).toBeVisible();
});
test('TC-04/05: localização negada, erro e recuperação preservam dados', async ({ page }) => {
  const api = await mockApi(page);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'geolocation', {
      value: {
        getCurrentPosition: (_ok: unknown, fail: (e: unknown) => void) =>
          fail({ code: 1, message: 'Denied' }),
      },
    });
  });
  await openSearch(page);
  api.setSearchFailure(true);
  await page.getByRole('combobox').fill('175');
  await expect(page.getByText('Não foi possível buscar linhas.')).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2aa', 'wcag22aa']).analyze()).violations,
  ).toEqual([]);
  api.setSearchFailure(false);
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await page.getByRole('option', { name: /Jabaquara/ }).click();
  await expect(page.getByText('Parada Alfa', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Encontrar ponto mais próximo' }).click();
  await expect(page.getByText(/Não foi possível acessar sua localização/)).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).withTags(['wcag2aa', 'wcag22aa']).analyze()).violations,
  ).toEqual([]);
  api.setPredictionFailure(true);
  await page.getByRole('button', { name: 'Atualizar previsões' }).click();
  await expect(page.getByText('Não foi possível carregar as previsões.')).toBeVisible();
  await expect(page.getByText('Parada Alfa', { exact: true })).toBeVisible();
  api.setPredictionFailure(false);
  await page.getByRole('button', { name: 'Tentar novamente' }).click();
  await expect(page.getByText('Não foi possível carregar as previsões.')).toHaveCount(0);
});
test('TC-UI: axe AA, teclado, reflow e texto ampliado', async ({ page }) => {
  await mockApi(page);
  await openSearch(page);
  const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
  await page.getByRole('combobox').fill('175');
  await expect(page.getByRole('option', { name: /Santana/ })).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
  await page.getByRole('combobox').press('ArrowDown');
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
  await page.getByRole('combobox').press('Enter');
  await expect(page.getByRole('heading', { name: '175T-10' })).toBeFocused();
  await expect(page.getByText('Parada Alfa', { exact: true })).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.evaluate(() =>
    document.documentElement.style.setProperty('font-size', '200%', 'important'),
  );
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe(
    '32px',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.getByRole('button', { name: 'Voltar' })).toBeVisible();
});

test('TC-UI-03: sugestões roláveis com viewport reduzido e toque', async ({ page, isMobile }) => {
  if (!isMobile) {
    test.skip();
    return;
  }
  await page.route('**/api/lines?*', (route) =>
    route.fulfill({
      json: {
        lines: Array.from({ length: 10 }, (_, index) => ({
          ...line,
          id: String(index + 1),
          destination: 'Destino ' + (index + 1),
        })),
      },
    }),
  );
  await page.route('**/api/lines/*/stops?*', (route) =>
    route.fulfill({ json: { stops, coverage: 'monitored', order: 'unknown' } }),
  );
  await page.route('**/api/lines/*/predictions', (route) => route.fulfill({ json: response() }));
  await page.setViewportSize({ width: 320, height: 320 });
  await openSearch(page);
  const input = page.getByRole('combobox');
  await input.tap();
  await input.fill('175');
  const list = page.getByRole('listbox');
  await expect(list).toBeVisible();
  await expect(input).toBeFocused();
  await expect
    .poll(() =>
      list.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      }),
    )
    .toBe(true);
  expect(await list.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  // Resize again after results appear to cover opening the keyboard with an existing list.
  await page.setViewportSize({ width: 320, height: 260 });
  await expect
    .poll(() =>
      list.evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return bounds.top >= 0 && bounds.bottom <= window.innerHeight;
      }),
    )
    .toBe(true);
  await expect(input).toBeFocused();
  await page.getByRole('option', { name: /Destino 10$/ }).scrollIntoViewIfNeeded();
  await page.getByRole('option', { name: /Destino 10$/ }).tap();
  await expect(page.getByText('Sentido Destino 10', { exact: true })).toBeVisible();
});

test('GTFS: endereço de parada presente apenas nas previsões aparece no resumo e lista', async ({
  page,
  context,
}) => {
  const address = 'Av. Santos Dumont, 87';
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: -23.527738, longitude: -46.631623, accuracy: 20 });
  await page.route('**/api/lines?*', (route) => route.fulfill({ json: { lines: [line, other] } }));
  await page.route('**/api/lines/*/stops?*', (route) =>
    route.fulfill({ json: { stops: [], coverage: 'monitored', order: 'unknown' } }),
  );
  await page.route('**/api/lines/*/predictions', (route) =>
    route.fulfill({
      json: {
        ...response(),
        predictions: [
          {
            stopId: '90015086',
            name: address,
            address,
            latitude: -23.527738,
            longitude: -46.631623,
            arrivals: [],
          },
        ],
      },
    }),
  );
  await openSearch(page);
  await page.getByRole('combobox').fill('175T-10');
  await page.getByRole('option', { name: /Jabaquara/ }).click();
  await expect(page.locator('.stop-row')).toContainText(address);
  await page.getByRole('button', { name: 'Encontrar ponto mais próximo' }).click();
  const nearest = page.getByRole('region', { name: 'Ponto monitorado mais próximo' });
  await expect(nearest).toContainText(address);
  await expect(nearest.getByText(address, { exact: true })).toHaveCount(1);
  await expect(page.getByText('Endereço indisponível')).toHaveCount(0);
});

test('TC-04-01/03: ponto físico mais próximo do sentido, mesmo sem previsão', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: -23.56, longitude: -46.64, accuracy: 10 });
  await page.route('**/api/lines?*', (route) => route.fulfill({ json: { lines: [line, other] } }));
  await page.route('**/api/lines/*/stops?*', (route) =>
    route.fulfill({ json: { stops, coverage: 'scheduled', order: 'unknown' } }),
  );
  await page.route('**/api/lines/*/predictions', (route) => route.fulfill({ json: response() }));
  await openSearch(page);
  await select(page);
  await page.getByRole('button', { name: 'Encontrar ponto mais próximo' }).click();
  const nearest = page.getByRole('region', { name: 'Ponto mais próximo' });
  await expect(nearest).toContainText('Parada Beta');
  await expect(nearest).toContainText('Sem previsão no momento');
  await page.getByText('Localização e distância', { exact: true }).click();
  await expect(page.getByText(/Distância aproximada em linha reta: Menos de 10 m/)).toBeVisible();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await context.setGeolocation({ latitude: -23.55, longitude: -46.63, accuracy: 10 });
  await page.getByRole('button', { name: 'Atualizar localização' }).click();
  await expect(nearest).toContainText('Parada Alfa');
  await expect(nearest).toContainText('6 min');
});

test('TC-05-06/07/08: estimativa no ponto próximo, falha, expiração e prioridade ao vivo', async ({
  page,
  context,
}) => {
  await page.clock.install();
  const generated = Date.now();
  let empty = false;
  let official = false;
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({ latitude: -23.56, longitude: -46.64, accuracy: 10 });
  await mockApi(page);
  await page.route('**/api/lines/*/stops?*', (route) =>
    route.fulfill({
      json: {
        stops,
        coverage: 'scheduled',
        order: 'itinerary',
        sequence: ['1', '2'],
        travelSeconds: [0, 120],
      },
    }),
  );
  await page.route('**/api/lines/*/predictions', async (route) =>
    route.fulfill({
      json: {
        ...response(official ? await page.evaluate(() => Date.now()) : generated),
        predictions: empty
          ? []
          : official
            ? [
                ...response(generated).predictions,
                {
                  ...response(generated).predictions[0],
                  stopId: '2',
                  arrivals: [
                    { vehicleId: '200', arrivalAt: new Date(generated + 600_000).toISOString() },
                  ],
                },
              ]
            : response(generated).predictions,
      },
    }),
  );
  await openSearch(page);
  await page.getByRole('combobox').fill('175');
  await page.getByRole('button', { name: 'Pesquisar' }).click();
  await page.getByRole('option', { name: /Jabaquara/ }).click();
  await page.getByRole('button', { name: 'Encontrar ponto mais próximo' }).click();
  const nearest = page.getByRole('region', { name: 'Ponto mais próximo' });
  await expect(nearest).toContainText('8 min');
  await expect(nearest).toContainText('Estimativa por percurso');
  await expect(nearest).toContainText('tempo programado');
  expect(await nearest.evaluate((el) => el.getBoundingClientRect().top)).toBeLessThan(
    await page
      .getByRole('heading', { name: 'Paradas da linha' })
      .evaluate((el) => el.getBoundingClientRect().top),
  );
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  empty = true;
  await page.getByRole('button', { name: 'Atualizar previsões' }).click();
  await expect(nearest).toContainText('Estimativa por percurso');
  await page.clock.fastForward(91_000);
  await expect(nearest).toContainText('Previsão desatualizada');
  await expect(nearest.locator('.minutes')).toHaveCount(0);
  await page.clock.fastForward(209_000);
  await expect(nearest).toContainText('Sem previsão no momento');
  official = true;
  empty = false;
  await page.getByRole('button', { name: /Atualizar previsões|Tentar novamente/ }).click();
  await expect(nearest).not.toContainText('Estimativa por percurso');
  await expect(nearest).toContainText('5 min');
});

test('MVP: programação GTFS e indicador de GPS na linha selecionada', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-27T12:00:00Z'));
  await page.route('**/api/lines?*', (route) => route.fulfill({ json: { lines: [line] } }));
  let live = false;
  await page.route('**/api/lines/*/predictions', (route) => {
    const now = Date.parse('2026-12-27T12:00:00Z');
    return route.fulfill({
      json: {
        generatedAt: new Date(now).toISOString(),
        fetchedAt: new Date(now).toISOString(),
        stale: false,
        predictions: live
          ? [
              {
                stopId: '1506179',
                name: 'Parada',
                latitude: null,
                longitude: null,
                arrivals: [
                  {
                    vehicleId: '123',
                    arrivalAt: new Date(now + 360000).toISOString(),
                    tracking: {
                      gpsAssociation: true,
                      positionCapturedAt: new Date(now).toISOString(),
                    },
                  },
                ],
              },
            ]
          : [],
      },
    });
  });
  await openSearch(page);
  await page.getByRole('combobox').fill('175');
  await page.getByRole('option', { name: /Jabaquara/ }).click();
  await expect(
    page.getByText('Horário aproximado da programação · sem confirmação em tempo real').first(),
  ).toBeVisible();
  await expect(page.locator('.scheduled-arrival').first()).toContainText('Horário da programação');
  live = true;
  await page.getByRole('button', { name: 'Atualizar previsões' }).click();
  await expect(page.getByText('Rastreada por GPS')).toBeVisible();
});

test('TC-09: feedback inline preserva a previsão original sem enviar coordenadas', async ({
  page,
}) => {
  let predictionCalls = 0;
  let refreshed = false;
  await openSearch(page);
  await page.clock.install({ time: new Date('2026-12-31T12:00:00.000Z') });
  await page.route('**/api/lines?*', (route) => route.fulfill({ json: { lines: [line] } }));
  await page.route('**/api/lines/*/stops?*', (route) =>
    route.fulfill({ json: { stops, coverage: 'monitored', order: 'unknown' } }),
  );
  await page.route('**/api/lines/*/predictions', (route) => {
    predictionCalls++;
    return route.fulfill({
      json: {
        generatedAt: '2026-12-31T11:59:59.000Z',
        fetchedAt: '2026-12-31T11:59:59.200Z',
        stale: false,
        predictions: [
          {
            stopId: '1',
            name: 'Parada Alfa',
            latitude: -23.55,
            longitude: -46.63,
            arrivals: [
              {
                vehicleId: refreshed ? '200' : '100',
                arrivalAt: refreshed ? '2026-12-31T12:10:00.000Z' : '2026-12-31T12:00:01.000Z',
              },
            ],
          },
        ],
      },
    });
  });
  let submitted: unknown;
  await page.route('**/api/feedback', async (route) => {
    submitted = route.request().postDataJSON();
    await route.fulfill({ status: 201, json: { accepted: true } });
  });
  const input = page.getByRole('combobox');
  await input.fill('175');
  await page.clock.fastForward(350);
  await page.getByRole('option', { name: /Jabaquara/ }).click();
  await expect(page.getByRole('heading', { name: '175T-10' })).toBeVisible();
  await expect(page.getByText('O ônibus chegou no tempo previsto?')).toBeHidden();
  await expect.poll(() => predictionCalls).toBe(1);
  refreshed = true;
  await page.getByRole('button', { name: 'Atualizar previsões' }).click();
  await expect.poll(() => predictionCalls).toBe(2);
  await page.clock.fastForward(1_100);
  await expect(page.getByText('O ônibus chegou no tempo previsto?')).toBeVisible();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.getByRole('button', { name: 'Sim' }).click();
  await expect(page.getByText('Obrigado pelo retorno.')).toBeVisible();
  expect(submitted).toMatchObject({
    outcome: 'yes',
    context: {
      lineId: '623',
      lineCode: '175T-10',
      direction: 1,
      stopId: '1',
      vehicleId: '100',
      predictedAt: '2026-12-31T12:00:01.000Z',
      source: 'sptrans',
    },
  });
  expect(JSON.stringify(submitted)).not.toMatch(/latitude|longitude/i);
});
