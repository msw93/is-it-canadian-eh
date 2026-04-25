import { supabase } from '@/integrations/supabase/client';
import { User } from '@/types/auth';
import { SubscriptionTier } from '@/services/openai';
import { logger } from '@/lib/logger';

export const fetchSubscriptionData = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (error) {
      logger.error('fetchSubscriptionData error:', error);
      return null;
    }
    return data;
  } catch (error) {
    logger.error('fetchSubscriptionData threw:', error);
    return null;
  }
};

export const ensureSubscriptionExists = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('user_subscriptions')
      .select('id')
      .eq('user_id', userId);

    if (error) {
      logger.error('ensureSubscriptionExists check failed:', error);
      return;
    }

    if (!data || data.length === 0) {
      const { error: insertError } = await supabase
        .from('user_subscriptions')
        .insert({
          user_id: userId,
          tier: 'free',
          searches_remaining: 10,
        });
      if (insertError) logger.error('ensureSubscriptionExists insert failed:', insertError);
    }
  } catch (error) {
    logger.error('ensureSubscriptionExists threw:', error);
  }
};

export const updateUserWithSubscription = (
  user: User,
  subscriptionData: { tier?: string; searches_remaining?: number; last_reset_date?: string } | null | undefined
): User => {
  if (!subscriptionData) return user;

  return {
    ...user,
    tier: subscriptionData.tier as SubscriptionTier,
    searchesRemaining: subscriptionData.searches_remaining ?? user.searchesRemaining,
    lastResetDate: subscriptionData.last_reset_date,
  };
};
