// stripe-webhook
//
// Verifies the Stripe signature and updates user_subscriptions on subscription
// lifecycle events. The signature check (constructEventAsync) is the only thing
// stopping a forged caller from upgrading any user — do NOT remove it.
//
// Idempotency note: Stripe retries webhooks. The current handler is mostly
// idempotent because the DB updates are deterministic (set tier=premium etc.),
// but if you add side effects (e.g. emails, audit logs) you should track
// processed event IDs in a `stripe_events` table.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4';
import Stripe from 'https://esm.sh/stripe@12.18.0?target=deno';

serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const stripeKey = Deno.env.get('STRIPE_SECRET_KEY');
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET');
  if (!stripeKey || !webhookSecret) {
    console.error('Stripe secrets are not configured');
    return new Response(JSON.stringify({ error: 'Server configuration error' }), { status: 500 });
  }

  const stripe = new Stripe(stripeKey, { apiVersion: '2023-10-16' });
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  const signature = req.headers.get('stripe-signature');
  if (!signature) {
    return new Response(JSON.stringify({ error: 'Missing signature' }), { status: 400 });
  }

  const body = await req.text();

  let event: Stripe.Event;
  try {
    // Deno requires the async variant — the sync constructEvent uses
    // Node-only crypto APIs.
    event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown';
    console.error(`Webhook signature verification failed: ${message}`);
    return new Response(JSON.stringify({ error: 'Invalid signature' }), { status: 400 });
  }

  console.log(`Webhook ${event.id}: ${event.type}`);

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.metadata?.userId;
        const tier = session.metadata?.tier;
        const customerId = typeof session.customer === 'string' ? session.customer : null;

        if (userId && tier) {
          const { error } = await supabase
            .from('user_subscriptions')
            .update({
              tier,
              searches_remaining: tier === 'premium' ? 999 : 10,
              stripe_customer_id: customerId,
            })
            .eq('user_id', userId);
          if (error) throw new Error(`Update failed: ${error.message}`);
        }
        break;
      }

      case 'customer.subscription.updated': {
        // Plan changes, reactivations, status flips. Mirror current status.
        const subscription = event.data.object as Stripe.Subscription;
        const customerId =
          typeof subscription.customer === 'string' ? subscription.customer : null;
        if (!customerId) break;

        const isActive =
          subscription.status === 'active' || subscription.status === 'trialing';

        const { error } = await supabase
          .from('user_subscriptions')
          .update({
            tier: isActive ? 'premium' : 'free',
            searches_remaining: isActive ? 999 : 10,
          })
          .eq('stripe_customer_id', customerId);
        if (error) console.error(`Subscription update failed: ${error.message}`);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId =
          typeof subscription.customer === 'string' ? subscription.customer : null;
        if (!customerId) break;

        const { error } = await supabase
          .from('user_subscriptions')
          .update({ tier: 'free', searches_remaining: 10 })
          .eq('stripe_customer_id', customerId);
        if (error) console.error(`Subscription delete failed: ${error.message}`);
        break;
      }
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'unknown';
    console.error(`Webhook handler error (event ${event.id}):`, message);
    // 500 so Stripe retries.
    return new Response(JSON.stringify({ error: 'Handler error' }), { status: 500 });
  }
});
