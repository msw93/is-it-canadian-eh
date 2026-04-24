import { defineConfig, devices } from '@playwright/test';

/**
 * Two projects:
 *   - `local`      → runs against the dev server with network mocks. Full flows, safe.
 *   - `prod-smoke` → runs against the live site (PROD_URL env). Read-only smoke tests only.
 *
 * Run locally:   npm run test:e2e           (starts dev server, runs local project)
 * Run prod:      PROD_URL=https://... npm run test:e2e:prod
 */

const PROD_URL = process.env.PROD_URL ?? 'https://example.invalid';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'local',
      testDir: './e2e/local',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'http://localhost:8080',
      },
    },
    {
      name: 'prod-smoke',
      testDir: './e2e/prod-smoke',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: PROD_URL,
      },
    },
  ],
  webServer: process.env.PLAYWRIGHT_NO_SERVER
    ? undefined
    : {
        command: 'npm run dev',
        url: 'http://localhost:8080',
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
