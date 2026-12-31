import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const width of [360, 390, 430]) {
  test(`Redesign em ${width}px preserva a jornada e evita corte lateral`, async ({
    page,
    context,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await context.grantPermissions(['geolocation']);
    await context.setGeolocation({ latitude: -23.55, longitude: -46.63, accuracy: 20 });
    const line = {
      id: '623',
      code: '175T-10',
      direction: 1,
      destination: 'Metrô Jabaquara',
      circular: false,
    };
    await page.route('**/api/lines/*/stops?*', (route) =>
      route.fulfill({
        json: {
          stops: [
            {
              id: '1',
              name: 'Parada Alfa',
              address: 'Rua A, 100',
              latitude: -23.55,
              longitude: -46.63,
            },
            {
              id: '2',
              name: 'Parada Beta',
              address: 'Rua B, 200',
              latitude: -23.56,
              longitude: -46.64,
            },
          ],
          coverage: 'scheduled',
          order: 'itinerary',
          sequence: ['1', '2'],
        },
      }),
    );
    await page.route('**/api/lines/*/predictions', (route) =>
      route.fulfill({
        json: {
          generatedAt: new Date().toISOString(),
          fetchedAt: new Date().toISOString(),
          stale: false,
          predictions: [
            {
              stopId: '1',
              name: 'Parada Alfa',
              arrivals: [
                { vehicleId: '1', arrivalAt: new Date(Date.now() + 360000).toISOString() },
              ],
            },
          ],
        },
      }),
    );
    await page.goto('/');
    await expect(
      page.getByRole('progressbar', { name: 'Progresso da configuração' }),
    ).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.evaluate(
      ({ favorite, theme }) =>
        localStorage.setItem(
          'spbus:profile',
          JSON.stringify({
            step: 'done',
            name: 'Ana',
            theme,
            size: 'padrao',
            favorites: [favorite],
          }),
        ),
      { favorite: line, theme: width === 360 ? 'cobalto' : width === 390 ? 'jardim' : 'ameixa' },
    );
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Minhas linhas' })).toBeVisible();
    const announcement = page.getByRole('dialog', { name: 'Atualização do SPBus' });
    await expect(announcement).toBeVisible();
    await announcement.getByRole('button', { name: 'Entendi' }).click();
    expect(
      (await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()).violations,
    ).toEqual([]);
    await page.screenshot({ path: `/tmp/spbus-home-${width}.png`, fullPage: true });
    await page.getByRole('button', { name: /^175T-10.*Jabaquara/ }).click();
    await expect(page.getByText('Parada Alfa', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Encontrar ponto mais próximo' }).click();
    await expect(page.getByRole('region', { name: 'Ponto mais próximo' })).toContainText(
      'Parada Alfa',
    );
    await expect(page.locator('.stop-list-ordered')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
      true,
    );
    await page.screenshot({ path: `/tmp/spbus-redesign-${width}.png`, fullPage: true });
  });
}
