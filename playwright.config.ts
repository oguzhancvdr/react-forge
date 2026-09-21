import { defineConfig, devices } from '@playwright/test';

const applicationUrl = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',

  fullyParallel: true,

  forbidOnly: Boolean(process.env.CI),

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ['list'],

    [
      'html',
      {
        open: 'never',
      },
    ],
  ],

  use: {
    baseURL: applicationUrl,

    screenshot: 'only-on-failure',

    trace: 'on-first-retry',

    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',

      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],

  webServer: {
    command: 'bun run build && bunx vite preview --host 127.0.0.1 --port 4173',

    env: {
      VITE_AUTH_MODE: 'api',
    },

    reuseExistingServer: !process.env.CI,

    timeout: 120_000,

    url: applicationUrl,
  },
});
