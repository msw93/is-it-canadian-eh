import type { Session } from '@supabase/supabase-js';
import { User } from '@/types/auth';
import { toast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { fetchSubscriptionData, updateUserWithSubscription } from '@/services/subscription';
import { logger } from '@/lib/logger';

export const refreshUserSubscriptionData = async (user: User | null): Promise<User | null> => {
  if (!user) return user;

  try {
    const subscriptionData = await fetchSubscriptionData(user.id);
    if (subscriptionData) {
      return updateUserWithSubscription(user, subscriptionData);
    }
    return user;
  } catch (error) {
    logger.error('Refresh subscription data failed:', error);
    return user;
  }
};

export const handleAuthError = (error: unknown, context: string): void => {
  logger.error(`${context} error:`, error);
  const message = error instanceof Error ? error.message : `Could not complete ${context.toLowerCase()}`;
  toast({
    title: `${context} failed`,
    description: message,
    variant: 'destructive',
  });
};

export const createUserFromSession = async (session: Session | null): Promise<User | null> => {
  if (!session) return null;

  const { id, email } = session.user;

  try {
    const subscriptionData = await fetchSubscriptionData(id);
    return {
      id,
      email: email || 'user@example.com',
      name: email?.split('@')[0] || 'User',
      tier: (subscriptionData?.tier as User['tier']) || 'free',
      searchesRemaining: subscriptionData?.searches_remaining || 10,
      lastResetDate: subscriptionData?.last_reset_date,
    };
  } catch (subError) {
    logger.error('Fetching subscription data failed:', subError);
    return {
      id,
      email: email || 'user@example.com',
      name: email?.split('@')[0] || 'User',
      tier: 'free',
      searchesRemaining: 10,
    };
  }
};

// Checks whether the signed-in user has the 'admin' role via the has_role RPC.
// The user_roles table/has_role function are defined in the 20260424000000_add_user_roles migration.
export const fetchIsAdmin = async (userId: string): Promise<boolean> => {
  try {
    // Generated types don't know about has_role yet; cast the client locally.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.rpc as any)('has_role', {
      _user_id: userId,
      _role: 'admin',
    });
    if (error) {
      logger.error('has_role RPC failed:', error);
      return false;
    }
    return data === true;
  } catch (e) {
    logger.error('has_role RPC threw:', e);
    return false;
  }
};
