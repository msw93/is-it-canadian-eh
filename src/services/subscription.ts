
import { supabase } from '@/integrations/supabase/client';
import { User } from '@/types/auth';
import { SubscriptionTier } from '@/services/openai';

// Fetch subscription data for a user
export const fetchSubscriptionData = async (userId: string) => {
  console.log('SubscriptionService: fetchSubscriptionData called for user:', userId);
  try {
    const { data, error } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    
    if (error) {
      console.error('SubscriptionService: Error fetching subscription data:', error);
      return null;
    }
    
    console.log('SubscriptionService: Subscription data found:', data);
    return data;
  } catch (error) {
    console.error('SubscriptionService: Unexpected error fetching subscription data:', error);
    return null;
  }
};

// Create default subscription if none exists
export const ensureSubscriptionExists = async (userId: string) => {
  console.log('SubscriptionService: ensureSubscriptionExists called for user:', userId);
  try {
    // Check if subscription exists
    const { data, error } = await supabase
      .from('user_subscriptions')
      .select('id')
      .eq('user_id', userId);
      
    if (error) {
      console.error('SubscriptionService: Error checking subscription:', error);
      return;
    }
    
    // If no subscription found, create default one
    if (!data || data.length === 0) {
      console.log('SubscriptionService: Creating default subscription for user:', userId);
      const { error: insertError } = await supabase
        .from('user_subscriptions')
        .insert({
          user_id: userId,
          tier: 'free',
          searches_remaining: 10
        });
        
      if (insertError) {
        console.error('SubscriptionService: Error creating subscription:', insertError);
      } else {
        console.log('SubscriptionService: Default subscription created successfully');
      }
    } else {
      console.log('SubscriptionService: Subscription already exists for user');
    }
  } catch (error) {
    console.error('SubscriptionService: Error in ensureSubscriptionExists:', error);
  }
};

// Update the user with subscription data
export const updateUserWithSubscription = (user: User, subscriptionData: any): User => {
  if (!subscriptionData) return user;
  
  const tier = subscriptionData.tier as SubscriptionTier;
  console.log('SubscriptionService: Updating user with subscription data, tier:', tier, 'searches:', subscriptionData.searches_remaining);
  
  return {
    ...user,
    tier,
    searchesRemaining: subscriptionData.searches_remaining,
    lastResetDate: subscriptionData.last_reset_date
  };
};
