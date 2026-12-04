import { expect, test } from '@playwright/test';

test.skip(!process.env.SMOKE_URL, 'Defina SMOKE_URL para rodar o smoke test.');

test('a página inicial abre e mostra o total de corridas', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
  await expect(page.getByText('Total de corridas', { exact: true })).toBeVisible();
  await expect(page.getByText('Corridas por dia', { exact: true })).toBeVisible();
});

test('a consulta de corridas por dia responde', async ({ request }) => {
  const res = await request.post('/api/analytics/query/corridas_por_dia', {
    data: { parameters: {} },
  });
  expect(res.status()).toBe(200);
});
