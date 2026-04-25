# Is It Canadian, Eh? 🇨🇦

A web app that analyzes a product (via photo or text) and tells you how Canadian it really is — brand origin, manufacturing, ownership, and Canadian-made alternatives. Originally scaffolded with [Lovable](https://lovable.dev/projects/a81dc7d5-1bdd-491e-a842-57bb6fe9bfd2); changes pushed to this repo are mirrored back into Lovable.

## Stack

- **Frontend:** Vite, React 18, TypeScript, Tailwind CSS, shadcn/ui (Radix), React Router v6, TanStack Query, react-hook-form + zod
- **Backend:** Supabase (Postgres + Auth + Edge Functions)
- **AI:** OpenAI (called from the `analyze-product` Edge Function)
- **Payments:** Stripe (via `create-checkout-session` and `stripe-webhook` Edge Functions)
- **Tests:** Vitest + Testing Library (unit/component), Playwright (E2E + prod smoke)

## Prerequisites

- Node.js 18+ and npm (use [nvm](https://github.com/nvm-sh/nvm) if you need a manager)
- A Supabase project — you'll need its URL and publishable (anon) key

## Getting started

```sh
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and fill in VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY

# 3. Start the dev server
npm run dev
```

The app runs at <http://localhost:8080>.

## Environment variables

See [`.env.example`](.env.example). Only the publishable Supabase key belongs in `.env` — service-role keys, the OpenAI key, and Stripe secrets live in Supabase project config and are read by the Edge Functions.

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (anon) key — safe to ship to the client |

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on port 8080 |
| `npm run build` | Production build |
| `npm run build:dev` | Development-mode build |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Run Vitest once |
| `npm run test:watch` | Vitest in watch mode |
| `npm run test:coverage` | Vitest with coverage |
| `npm run test:e2e` | Playwright `local` project (mocked network, full flows) |
| `npm run test:e2e:prod` | Playwright `prod-smoke` against `PROD_URL` (read-only) |
| `npm run knip` | Find unused exports/files |

Run a single Vitest file: `npx vitest run src/path/to/File.test.tsx`.

Run prod smoke tests against a deploy:

```sh
PROD_URL=https://your-deploy.example.com npm run test:e2e:prod
```

## Project layout

```
src/
  App.tsx                    # Routes + auth guards + providers
  pages/                     # Route components (Landing, Index, SignIn, Pricing, History, Admin, …)
  components/
    ProductAnalyzer.tsx      # Main analyze flow
    Camera.tsx               # Camera capture for product photos
    pricing/, auth/          # Feature-grouped components
    ui/                      # shadcn/ui primitives (vendored — edit in place)
  contexts/auth/             # Supabase auth context + provider
  hooks/                     # useAuth, useCamera, useProductAnalysis, …
  services/                  # openai.ts, searchHistory.ts, subscription.ts, userSubscription.ts
  integrations/supabase/     # Generated Supabase client + types
  test/                      # Vitest setup + shared mocks
supabase/
  functions/
    analyze-product/         # Calls OpenAI to analyze a product
    create-checkout-session/ # Stripe Checkout session creation
    stripe-webhook/          # Stripe subscription webhooks
  migrations/                # SQL migrations
e2e/
  local/                     # Mocked-network Playwright tests
  prod-smoke/                # Read-only smoke tests against a live URL
```

The `@/*` path alias maps to `src/*` — prefer it over long relative imports.

## Deployment

Open the [Lovable project](https://lovable.dev/projects/a81dc7d5-1bdd-491e-a842-57bb6fe9bfd2) and use **Share → Publish**, or deploy the Vite build (`npm run build`, then serve `dist/`) on any static host. Supabase Edge Functions are deployed via `supabase functions deploy <name>`.
