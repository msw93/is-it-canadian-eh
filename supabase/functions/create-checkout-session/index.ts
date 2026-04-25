// create-checkout-session
//
// Hardening notes (vs. previous version):
// - Requires a valid Supabase JWT. `userId` is derived from the JWT, never
//   trusted from the request body — previously a caller could spoof anyone
//   else's userId.
// - `priceId` is checked against an env-var allowlist
//   (STRIPE_ALLOWED_PRICE_IDS, comma-separated). Without this, callers could
//   bill against any price in your Stripe account.
// - `successUrl` / `cancelUrl` must be on `APP_URL` to prevent open-redirect
//   abuse via the post-checkout flow.
//
// Required function secrets:
//   STRIPE_SECRET_KEY            - Stripe secret
//   STRIPE_ALLOWED_PRICE_IDS     - comma-separated price IDs the client may
//                                  request (e.g. price_abc,price_def)
//   APP_URL                      - canonical app origin (e.g.
//                                  https://canadiancheck.com)
//   SUPABASE_URL / ANON / SERVICE_ROLE_KEY - auto-injected by Supabase

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4';
import Stripe from 'https://esm.sh/stripe@12.18.0?target=deno';

const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN') ?? '*';
const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const isSameOrigin = (urlString: string, expectedOrigin: string): boolean => {
  try {
    const url = new URL(urlString);
    const expected = new URL(expectedOrigin);
    return url.origin === expected.origin;
  } catch {
    return false;
  }
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  // --- 1. Authenticate ---------------------------------------------------
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return json({ error: 'Unauthorized' }, 401);

  const userClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: authHeader } } }
  );
  const { data: userData, error: authError } = await userClient.auth.getUser();
  if (authError || !userData.user?.email) return json({ error: 'Unauthorized' }, 401);

  const userId = userData.user.id;
  const userEmail = userData.user.email;

  // --- 2. Parse + validate input ----------------------------------------
  let body: { priceId?: unknown; tier?: unknown; successUrl?: unknown; cancelUrl?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  const { priceId, tier, successUrl, cancelUrl } = body;

  if (typeof priceId !== 'string' || typeof tier !== 'string') {
    return json({ error: 'priceId and tier are required strings' }, 400);
  }
  if (typeof successUrl !== 'string' || typeof cancelUrl !== 'string') {
    return json({ error: 'successUrl and cancelUrl are required strings' }, 400);
  }

  const allowedPriceIds = (Deno.env.get('STRIPE_ALLOWED_PRICE_IDS') ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (allowedPriceIds.length === 0) {
    console.error('STRIPE_ALLOWED_PRICE_IDS is not configured');
    return json({ error: 'Server misconfigured' }, 500);
  }
  if (!allowedPriceIds.includes(priceId)) {
    return json({ error: 'Unknown priceId' }, 400);
  }

  const appUrl = Deno.env.get('APP_URL');
  if (!appUrl) {
    console.error('APP_URL is not configured');
    return json({ error: 'Server misconfigured' }, 500);
  }
  if (!isSameOrigin(successUrl, appUrl) || !isSameOrigin(cancelUrl, appUrl)) {
    return json({ error: 'Redirect URLs must be on the configured app origin' }, 400);
  }

  // --- 3. Create Stripe session -----------------------------------------
  const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
  if (!stripeKey) {
    console.error('STRIPE_SECRET_KEY not configured');
    return json({ error: 'Server misconfigured' }, 500);
  }

  const stripe = new Stripe(stripeKey, { apiVersion: '2023-10-16' });

  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      mode: 'subscription',
      success_url: successUrl,
      cancel_url: cancelUrl,
      customer_email: userEmail,
      client_reference_id: userId,
      metadata: { userId, tier },
    });
    return json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error(`Stripe checkout error for user ${userId}:`, message);
    return json({ error: 'Could not create checkout session' }, 500);
  }
});
