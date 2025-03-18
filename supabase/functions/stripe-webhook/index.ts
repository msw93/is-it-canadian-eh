
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4';
import Stripe from 'https://esm.sh/stripe@12.18.0?target=deno';

serve(async (req) => {
  const stripeKey = Deno.env.get('STRIPE_SECRET_KEY') || '';
  const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET') || '';
  
  if (!stripeKey || !webhookSecret) {
    console.error('Missing Stripe keys');
    return new Response(JSON.stringify({ error: 'Server configuration error' }), { status: 500 });
  }

  const stripe = new Stripe(stripeKey, {
    apiVersion: '2023-10-16',
  });

  const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
  const supabase = createClient(supabaseUrl, supabaseKey);

  try {
    // Get the signature from the request header
    const signature = req.headers.get('stripe-signature');
    if (!signature) {
      throw new Error('No signature provided');
    }

    // Get the request body as text
    const body = await req.text();
    
    // Verify the webhook signature
    const event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    console.log(`Webhook received: ${event.type}`);

    // Handle specific events
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.metadata?.userId;
        const tier = session.metadata?.tier;

        if (userId && tier) {
          console.log(`Updating subscription for user ${userId} to ${tier}`);
          
          // Update user's subscription in Supabase
          const { error } = await supabase
            .from('user_subscriptions')
            .update({ 
              tier, 
              searches_remaining: tier === 'premium' ? 999 : 10 
            })
            .eq('user_id', userId);

          if (error) {
            console.error(`Error updating subscription: ${error.message}`);
            throw new Error(`Failed to update subscription: ${error.message}`);
          }
          
          console.log(`Subscription updated successfully for user ${userId}`);
        }
        break;
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        const customerId = subscription.customer;
        
        // Find the user associated with this Stripe customer
        const { data: customerData, error: customerError } = await supabase
          .from('user_subscriptions')
          .select('user_id')
          .eq('stripe_customer_id', customerId)
          .single();
          
        if (customerError) {
          console.error(`Error finding customer: ${customerError.message}`);
        } else if (customerData) {
          console.log(`Downgrading subscription for user ${customerData.user_id}`);
          
          // Downgrade to free tier
          const { error } = await supabase
            .from('user_subscriptions')
            .update({ 
              tier: 'free', 
              searches_remaining: 10 
            })
            .eq('user_id', customerData.user_id);
            
          if (error) {
            console.error(`Error downgrading subscription: ${error.message}`);
          } else {
            console.log(`Subscription downgraded successfully for user ${customerData.user_id}`);
          }
        }
        break;
      }
    }

    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (error) {
    console.error(`Webhook error: ${error.message}`);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 400 }
    );
  }
});
