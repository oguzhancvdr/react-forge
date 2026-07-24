import { expect, test } from '@playwright/test';

import { defaultMockUser, installMockAuthApi } from './support/mock-auth-api';

test('protected route redirects to login', async ({ page }) => {
  await installMockAuthApi(page);

  await page.goto('/app');

  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fapp$/);

  await expect(
    page.getByRole('heading', {
      name: 'Sign in',
    }),
  ).toBeVisible();
});

test('login form displays validation errors', async ({ page }) => {
  await installMockAuthApi(page);

  await page.goto('/login');

  await page
    .getByRole('button', {
      name: 'Sign in',
    })
    .click();

  await expect(page.getByText('Username is required.')).toBeVisible();

  await expect(page.getByText('Password is required.')).toBeVisible();
});

test('user can sign in and reach the application', async ({ page }) => {
  await installMockAuthApi(page);

  await page.goto('/login');

  await page.getByLabel(/Username/i).fill('admin');

  await page.getByLabel(/Password/i).fill('secret');

  await page
    .getByRole('button', {
      name: 'Sign in',
    })
    .click();

  await expect(page).toHaveURL('/app');

  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Application',
    }),
  ).toBeVisible();
});

test('authenticated user can sign out', async ({ page }) => {
  await installMockAuthApi(page, {
    initialUser: defaultMockUser,
  });

  await page.goto('/app');

  await page
    .getByRole('button', {
      name: 'Sign out',
    })
    .click();

  await expect(page).toHaveURL('/login');

  await expect(
    page.getByRole('heading', {
      name: 'Sign in',
    }),
  ).toBeVisible();
});
