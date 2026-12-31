import { test, expect } from '@playwright/test';

test('TC-06: configuração, favoritos e reabertura', async ({ page }) => {
  await page.route('**/api/lines?*', (route) =>
    route.fulfill({
      json: {
        lines: [
          {
            id: '623',
            code: '175T-10',
            direction: 1,
            destination: 'Metrô Jabaquara',
            circular: false,
          },
          {
            id: '624',
            code: '175T-10',
            direction: 2,
            destination: 'Metrô Santana',
            circular: false,
          },
        ],
      },
    }),
  );
  await page.goto('/');
  await page.getByLabel('Como podemos chamar você?').fill('Ana');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByLabel('Ameixa').check();
  await page.getByLabel('Grande', { exact: true }).check();
  await page.reload();
  await expect(page.getByLabel('Ameixa')).toBeChecked();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await page.getByRole('button', { name: 'Adicionar linha' }).click();
  await page.getByRole('combobox').fill('175');
  await page.getByRole('option', { name: /Jabaquara/ }).click();
  await page.getByRole('button', { name: 'Adicionar linha' }).click();
  await page.getByRole('combobox').fill('175');
  await page.getByRole('option', { name: /Santana/ }).click();
  await page.getByRole('button', { name: 'Finalizar configuração' }).click();
  await expect(page.getByAltText('hidekimsk')).toBeVisible();
  await page.getByRole('button', { name: 'Ir para minhas linhas' }).click();
  const announcement = page.getByRole('dialog', { name: 'Atualização do SPBus' });
  await expect(announcement).toBeVisible();
  await announcement.getByRole('button', { name: 'Entendi' }).click();
  await page.reload();
  await expect(page.getByText('Olá, Ana')).toBeVisible();
  await expect(page.getByRole('button', { name: /^175T-10.*Jabaquara/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /^175T-10.*Santana/ })).toBeVisible();
  await page.getByRole('button', { name: /Remover.*Santana/ }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: /^175T-10.*Santana/ })).toHaveCount(0);
});
