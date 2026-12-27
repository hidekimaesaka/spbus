import { expect, test } from '@playwright/test';

test('prévia da #82 permite avançar durante a chegada e a assinatura', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/previa-animacoes.html');
  const bus = page.locator('.arrival-bus');
  await expect(bus).toHaveCSS('animation-name', 'bus-arrives');
  await page.getByLabel('Nome ou apelido').fill('Ana');
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByRole('img', { name: 'hidekimsk' })).toHaveCSS(
    'animation-name',
    'signature-in',
  );
  await page.getByRole('button', { name: 'Abrir Minhas linhas' }).click();
  await expect(page.getByRole('heading', { name: 'Minhas linhas' })).toBeVisible();
});

test('cenas estáticas preservam texto e marca a 200%', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/previa-animacoes.html');
  await page.evaluate(() => {
    document.documentElement.style.fontSize = '200%';
  });
  await expect(page.locator('.arrival-bus')).toHaveCSS('animation-name', 'none');
  await expect(page.getByText('Obrigado por testar', { exact: false })).toBeVisible();
  await page.getByRole('button', { name: 'Continuar' }).click();
  await expect(page.getByAltText('hidekimsk')).toHaveCSS('animation-name', 'none');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.getByLabel('Reproduzir movimento').uncheck();
  await expect(page.getByAltText('hidekimsk')).toHaveCSS('animation-name', 'none');
});
