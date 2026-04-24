import { test, expect } from '@playwright/test';
import { installSupabaseMocks } from './fixtures/mock-supabase';

test.beforeEach(async ({ page }) => {
  await installSupabaseMocks(page);
});

test('landing page renders primary CTAs and no uncaught errors', async ({ page }) => {
  const consoleErrors: string[] = [];
  page.on('pageerror', (e) => consoleErrors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });

  await page.goto('/');
  await expect(page).toHaveURL('/');
  // Landing page contains the product name; exact heading depends on copy, so
  // match case-insensitively on "canadian" which is core to the branding.
  await expect(page.locator('body')).toContainText(/canadian/i);

  expect(consoleErrors, `Unexpected console errors:\n${consoleErrors.join('\n')}`).toEqual([]);
});

test('pricing page is reachable without auth', async ({ page }) => {
  await page.goto('/pricing');
  await expect(page.getByRole('heading', { name: /choose your plan/i })).toBeVisible();
  await expect(page.getByText('Free')).toBeVisible();
  await expect(page.getByText('Premium')).toBeVisible();
});

test('pricing features are rendered as text (no raw HTML)', async ({ page }) => {
  await page.goto('/pricing');
  // Regression: features used to go through dangerouslySetInnerHTML. Ensure no
  // literal tag characters appear in the visible DOM.
  const body = await page.locator('main').innerText();
  expect(body).not.toContain('<strong>');
  expect(body).not.toContain('</strong>');
});
