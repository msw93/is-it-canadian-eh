import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/lib/logger';

// Ensures a user has a default free-tier subscription row before their first
// analysis. The analyze-product edge function relies on this row existing.
export const setupSubscription = async (userId: string): Promise<void> => {
  const { data, error } = await supabase
    .from('user_subscriptions')
    .select('id')
    .eq('user_id', userId);

  if (error) {
    logger.error('setupSubscription check failed:', error);
    return;
  }

  if (!data || data.length === 0) {
    const { error: insertError } = await supabase
      .from('user_subscriptions')
      .insert({ user_id: userId, tier: 'free', searches_remaining: 10 });
    if (insertError) logger.error('setupSubscription insert failed:', insertError);
  }
};
