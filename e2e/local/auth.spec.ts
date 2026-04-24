import { test, expect } from '@playwright/test';
import { defaultState, installSupabaseMocks } from './fixtures/mock-supabase';

test('protected /app redirects unauthenticated users to /sign-in', async ({ page }) => {
  await installSupabaseMocks(page);
  await page.goto('/app');
  await expect(page).toHaveURL(/\/sign-in/);
});

test('sign-in page renders the form', async ({ page }) => {
  await installSupabaseMocks(page);
  await page.goto('/sign-in');
  await expect(page.locator('input[type="email"]').first()).toBeVisible();
  await expect(page.locator('input[type="password"]').first()).toBeVisible();
});

test('admin route denies non-admins', async ({ page }) => {
  const state = defaultState();
  state.session = {
    access_token: 'fake',
    refresh_token: 'fake',
    user: { id: 'user-1', email: 'regular@example.com' },
  };
  state.isAdmin = false;
  await installSupabaseMocks(page, state);

  // Seed auth storage so the app sees an active session on load.
  await page.addInitScript((session) => {
    window.localStorage.setItem(
      'sb-apnlhxmefpogzpibdzkq-auth-token',
      JSON.stringify({ currentSession: session, expiresAt: Date.now() / 1000 + 3600 })
    );
  }, state.session);

  await page.goto('/admin');
  // AdminRoute should send non-admins to /app.
  await expect(page).toHaveURL(/\/app|\/sign-in/);
});
