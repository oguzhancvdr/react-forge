import type { Page } from '@playwright/test';

export type MockAuthenticatedUser = {
  displayName: string;
  id: string;
  permissions: string[];
  roles: string[];
};

export const defaultMockUser: MockAuthenticatedUser = {
  displayName: 'Template User',
  id: 'template-user',

  permissions: [],

  roles: [],
};

type MockAuthApiOptions = {
  initialUser?: MockAuthenticatedUser | null;
};

export async function installMockAuthApi(
  page: Page,
  { initialUser = null }: MockAuthApiOptions = {},
) {
  let currentUser = initialUser;

  await page.route('**/api/auth/me', async (route) => {
    if (!currentUser) {
      await route.fulfill({
        status: 401,

        contentType: 'application/json',

        body: JSON.stringify({
          message: 'Unauthenticated.',
        }),
      });

      return;
    }

    await route.fulfill({
      status: 200,

      contentType: 'application/json',

      body: JSON.stringify(currentUser),
    });
  });

  await page.route('**/api/auth/login', async (route) => {
    const credentials = route.request().postDataJSON() as {
      password?: string;
      username?: string;
    };

    if (credentials.username !== 'admin' || credentials.password !== 'secret') {
      await route.fulfill({
        status: 401,

        contentType: 'application/json',

        body: JSON.stringify({
          message: 'Invalid username or password.',
        }),
      });

      return;
    }

    currentUser = defaultMockUser;

    await route.fulfill({
      status: 200,

      contentType: 'application/json',

      body: JSON.stringify(currentUser),
    });
  });

  await page.route('**/api/auth/logout', async (route) => {
    currentUser = null;

    await route.fulfill({
      status: 204,
    });
  });

  return {
    getCurrentUser() {
      return currentUser;
    },

    setCurrentUser(user: MockAuthenticatedUser | null) {
      currentUser = user;
    },
  };
}
