import { test, expect } from '@playwright/test';

/**
 * Read-only smoke tests against the production deploy. These:
 *   - MUST NOT create accounts, sign in, or write to any backend
 *   - MUST NOT interact with Stripe
 *   - ARE safe to run on every deploy
 *
 * Configure via: PROD_URL=https://your-site.com npm run test:e2e:prod
 */

test.beforeEach(async ({ page, baseURL }) => {
  test.skip(!baseURL || baseURL.includes('example.invalid'), 'PROD_URL not set; skipping prod smoke.');

  // Block anything that looks like write traffic or third-party tracking.
  await page.route('**/*', async (route) => {
    const req = route.request();
    const method = req.method();
    const url = req.url();

    // Block any non-GET/HEAD to the backend — belt-and-suspenders safety.
    if (method !== 'GET' && method !== 'HEAD' && /supabase\.co|stripe\.com/.test(url)) {
      return route.abort();
    }
    return route.continue();
  });
});

test('landing page loads and has no pageerror', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
  expect(response?.ok()).toBe(true);
  await expect(page.locator('body')).toContainText(/canadian/i);
  expect(errors, `pageerror:\n${errors.join('\n')}`).toEqual([]);
});

test('pricing page loads', async ({ page }) => {
  const response = await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
  expect(response?.ok()).toBe(true);
  await expect(page.getByRole('heading', { name: /choose your plan/i })).toBeVisible();
});

test('sign-in page renders form', async ({ page }) => {
  const response = await page.goto('/sign-in', { waitUntil: 'domcontentloaded' });
  expect(response?.ok()).toBe(true);
  await expect(page.locator('input[type="email"]').first()).toBeVisible();
});
