import { expect, test } from '@playwright/test';

import { installMockAuthApi } from './support/mock-auth-api';

test('public application route loads', async ({ page }) => {
  await installMockAuthApi(page);

  await page.goto('/');

  await expect(page).toHaveTitle(/Welcome/);
});

test('unknown route displays 404 page', async ({ page }) => {
  await installMockAuthApi(page);

  await page.goto('/missing-route');

  await expect(
    page.getByRole('heading', {
      name: 'Page not found',
    }),
  ).toBeVisible();
});
