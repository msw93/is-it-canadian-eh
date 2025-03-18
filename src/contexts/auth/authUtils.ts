
import { User } from '@/types/auth';
import { toast } from "@/components/ui/use-toast";
import { supabase } from '@/integrations/supabase/client';
import { fetchSubscriptionData, updateUserWithSubscription } from '@/services/subscription';

export const refreshUserSubscriptionData = async (user: User | null): Promise<User | null> => {
  console.log('AuthUtils: refreshSubscriptionData called, user:', user?.id);
  if (!user) {
    console.log('AuthUtils: No user, skipping refreshSubscriptionData');
    return user;
  }
  
  try {
    // Then fetch the subscription data
    const subscriptionData = await fetchSubscriptionData(user.id);
    
    if (subscriptionData) {
      return updateUserWithSubscription(user, subscriptionData);
    } else {
      console.log('AuthUtils: No subscription data found during refresh');
      return user;
    }
  } catch (error) {
    console.error('AuthUtils: Error refreshing subscription data:', error);
    return user;
  }
};

export const handleAuthError = (error: any, context: string): void => {
  console.error(`AuthUtils: ${context} error:`, error);
  toast({
    title: `${context} failed`,
    description: error.message || `Could not complete ${context.toLowerCase()}`,
    variant: "destructive",
  });
};

export const createUserFromSession = async (session: any): Promise<User | null> => {
  if (!session) return null;
  
  const { id, email } = session.user;
  
  try {
    // Fetch subscription data
    console.log('AuthUtils: Fetching subscription data for user');
    const subscriptionData = await fetchSubscriptionData(id);
    
    return {
      id,
      email: email || 'user@example.com',
      name: email?.split('@')[0] || 'User',
      tier: (subscriptionData?.tier as any) || 'free',
      searchesRemaining: subscriptionData?.searches_remaining || 10,
      lastResetDate: subscriptionData?.last_reset_date
    };
  } catch (subError) {
    console.error('AuthUtils: Error fetching subscription data:', subError);
    // Return basic user even if subscription data fails
    return {
      id,
      email: email || 'user@example.com',
      name: email?.split('@')[0] || 'User',
      tier: 'free',
      searchesRemaining: 10
    };
  }
};
