import type { Page, Route } from '@playwright/test';

// The app reads VITE_SUPABASE_URL at build/dev time. We match any call whose host
// ends with supabase.co or is the configured dev project, regardless of host.
const isSupabaseUrl = (url: string) => /supabase\.co|apnlhxmefpogzpibdzkq/.test(url);

const json = (route: Route, body: unknown, status = 200) =>
  route.fulfill({
    status,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });

interface MockState {
  session: null | {
    access_token: string;
    refresh_token: string;
    user: { id: string; email: string };
  };
  subscription: {
    tier: 'free' | 'premium';
    searches_remaining: number;
    last_reset_date?: string;
  };
  isAdmin: boolean;
}

export const defaultState = (): MockState => ({
  session: null,
  subscription: { tier: 'free', searches_remaining: 10 },
  isAdmin: false,
});

/**
 * Installs network mocks for every Supabase REST, Auth, and RPC call used by the
 * app. Tests mutate the returned `state` object to drive different scenarios.
 */
export async function installSupabaseMocks(page: Page, state: MockState = defaultState()) {
  await page.route(
    (url) => isSupabaseUrl(url.toString()),
    async (route) => {
      const url = new URL(route.request().url());
      const method = route.request().method();
      const path = url.pathname;

      // --- Auth endpoints ----------------------------------------------------
      if (path.endsWith('/auth/v1/token')) {
        const body = route.request().postDataJSON() as { email?: string };
        state.session = {
          access_token: 'fake-access',
          refresh_token: 'fake-refresh',
          user: { id: 'user-1', email: body.email ?? 'test@example.com' },
        };
        return json(route, {
          access_token: state.session.access_token,
          refresh_token: state.session.refresh_token,
          token_type: 'bearer',
          expires_in: 3600,
          user: state.session.user,
        });
      }

      if (path.endsWith('/auth/v1/signup')) {
        const body = route.request().postDataJSON() as { email?: string };
        return json(route, {
          id: 'user-1',
          email: body.email ?? 'test@example.com',
          confirmation_sent_at: new Date().toISOString(),
        });
      }

      if (path.endsWith('/auth/v1/logout')) {
        state.session = null;
        return json(route, {});
      }

      if (path.endsWith('/auth/v1/user')) {
        if (!state.session) return json(route, { error: 'not_authenticated' }, 401);
        return json(route, state.session.user);
      }

      // --- RPC ---------------------------------------------------------------
      if (path.includes('/rest/v1/rpc/has_role')) {
        return json(route, state.isAdmin);
      }

      // --- Tables ------------------------------------------------------------
      if (path.includes('/rest/v1/user_subscriptions')) {
        if (method === 'GET') {
          // maybeSingle expects a single object or 406; we always return an array
          // which the supabase-js client normalizes correctly.
          return json(route, [
            {
              user_id: state.session?.user.id ?? 'user-1',
              tier: state.subscription.tier,
              searches_remaining: state.subscription.searches_remaining,
              last_reset_date: state.subscription.last_reset_date ?? null,
            },
          ]);
        }
        if (method === 'POST' || method === 'PATCH') return json(route, {}, 204);
      }

      if (path.includes('/rest/v1/product_searches') || path.includes('/rest/v1/alternative_products')) {
        if (method === 'GET') return json(route, []);
        return json(route, {}, 204);
      }

      // Edge functions (analyze-product etc.): return a canned successful analysis.
      if (path.includes('/functions/v1/analyze-product')) {
        return json(route, {
          productName: 'Test Maple Syrup',
          isCanadian: true,
          confidence: 0.92,
          explanation: 'Made in Quebec',
          alternatives: [],
        });
      }

      // Default: empty 200 — we want to notice new endpoints, not crash on them.
      return json(route, {});
    }
  );
}
