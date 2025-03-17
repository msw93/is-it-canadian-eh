
import { supabase } from '@/integrations/supabase/client';
import { User } from '@/types/auth';

// Check if a subscription exists, if not, setup the default subscription
export const setupSubscription = async (userId: string): Promise<void> => {
  console.log("UserSubscription: Setting up subscription for user:", userId);
  
  const { data, error } = await supabase
    .from('user_subscriptions')
    .select('*')
    .eq('user_id', userId);
    
  if (error) {
    console.error('UserSubscription: Error checking subscription:', error);
    return;
  }
  
  if (!data || data.length === 0) {
    console.log("UserSubscription: No subscription found, creating default");
    // Create a default subscription for the user
    await supabase.from('user_subscriptions').insert({
      user_id: userId,
      tier: 'free',
      searches_remaining: 10
    });
    console.log("UserSubscription: Default subscription created");
  } else {
    console.log("UserSubscription: Subscription already exists");
  }
};

// Decrement the user's remaining searches
export const decrementSearches = async (user: User | null): Promise<void> => {
  if (!user || !user.id) {
    console.log("UserSubscription: Cannot decrement searches - no user");
    return;
  }
  
  console.log("UserSubscription: Decrementing searches for user:", user.id);
  
  const { error } = await supabase
    .from('user_subscriptions')
    .update({ 
      searches_remaining: Math.max(0, (user.searchesRemaining || 1) - 1) 
    })
    .eq('user_id', user.id);
    
  if (error) {
    console.error('UserSubscription: Error updating search count:', error);
  } else {
    console.log("UserSubscription: Searches decremented successfully");
  }
};
