# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

"Is It Canadian, Eh?" — a Vite + React + TypeScript SPA that analyzes products to determine Canadian-ness, with auth, search history, Stripe-paid subscriptions, and an admin view. Originally generated/managed via Lovable (`lovable.dev`); changes pushed here also reflect in Lovable.

## Commands

- `npm run dev` — Vite dev server on port 8080
- `npm run build` / `npm run build:dev` — production / development build
- `npm run lint` — ESLint
- `npm run typecheck` — `tsc --noEmit`
- `npm test` / `npm run test:watch` / `npm run test:coverage` — Vitest (jsdom; setup in `src/test/setup.ts`)
- Run a single test: `npx vitest run src/path/to/File.test.tsx` (or `-t "test name"`)
- `npm run test:e2e` — Playwright `local` project (auto-starts dev server, network-mocked full flows in `e2e/local/`)
- `PROD_URL=https://… npm run test:e2e:prod` — read-only smoke tests against live site (`e2e/prod-smoke/`)
- `npm run knip` — unused-code/exports check

## Architecture

**Stack:** Vite + React 18 + TypeScript, Tailwind + shadcn/ui (Radix primitives in `src/components/ui/`), React Router v6, TanStack Query, react-hook-form + zod, Supabase JS client, Sonner/Radix toasts.

**Routing entrypoint:** `src/App.tsx` defines all routes plus `ProtectedRoute` (requires login) and `AdminRoute` (requires `isAdmin`) guards backed by `useAuth`. Top-level providers wrap the tree in this order: `QueryClientProvider` → `AuthProvider` → `Toaster` → `ErrorBoundary` → `Router`. The QueryClient is configured with `retry: false` and `refetchOnWindowFocus: false` — keep that in mind when adding queries.

**Auth:** `src/contexts/auth/AuthContext` + `src/hooks/useAuth.tsx` wrap Supabase auth and expose `isLoggedIn`, `isAuthInitialized`, `isAdmin`. Always gate on `isAuthInitialized` before redirecting (see how `ProtectedRoute` does it) — otherwise unauthenticated flicker redirects logged-in users.

**Backend = Supabase.** The frontend talks only to Supabase:
- `src/integrations/supabase/` — generated client + types.
- `supabase/functions/` — Edge Functions: `analyze-product` (calls OpenAI; see `src/services/openai.ts` on the client side), `create-checkout-session` and `stripe-webhook` (Stripe subscriptions; client side in `src/services/subscription.ts` + `userSubscription.ts`).
- `supabase/migrations/` — SQL migrations (admin role added in `20260424000000_add_user_roles.sql`).

**Domain modules:**
- Product analysis flow: `src/components/ProductAnalyzer.tsx` + `src/components/Camera.tsx` + `src/hooks/useCamera.tsx` + `src/hooks/useProductAnalysis.tsx` → calls the `analyze-product` edge function, persists via `src/services/searchHistory.ts`.
- Subscription/pricing: `src/pages/Pricing.tsx` + `src/components/pricing/` + `src/services/subscription.ts`.
- Pages: `Landing` (public `/`), `Index` (`/app`, protected), `History`, `Admin`, `SignIn`/`SignUp`/`AuthCallback`, `Pricing`, `NotFound`.

**Path alias:** `@/*` → `src/*` (Vite + tsconfig). Use it instead of long relative imports.

**Styling:** Tailwind config uses a `canada-red` brand color and standard shadcn theme tokens. shadcn components are vendored under `src/components/ui/` — edit them in place rather than re-installing.

## Environment

`.env` (see `.env.example`):
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY` (anon/publishable — safe to expose)

Edge Function secrets (OpenAI key, Stripe keys, Stripe webhook secret) live in Supabase project config, not in `.env`.

## Testing notes

- Unit/component tests live next to the source as `*.test.ts(x)` (e.g. `Camera.test.tsx`, `useProductAnalysis.test.tsx`, `subscription.test.ts`). Mocks in `src/test/mocks/`.
- E2E `local` project mocks network so flows can run end-to-end without hitting Supabase. `prod-smoke` is read-only — never add destructive flows there.
- Playwright auto-starts `npm run dev` unless `PLAYWRIGHT_NO_SERVER` is set.
