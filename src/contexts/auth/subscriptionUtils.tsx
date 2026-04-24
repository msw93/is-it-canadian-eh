import { User } from '@/types/auth';
import { refreshUserSubscriptionData } from './authUtils';
import { toast } from '@/components/ui/use-toast';
import { AuthState } from './types';
import { logger } from '@/lib/logger';

export const refreshSubscriptionData = async (
  user: User | null,
  setAuthState: React.Dispatch<React.SetStateAction<AuthState>>
) => {
  if (!user) return;

  try {
    const updatedUser = await refreshUserSubscriptionData(user);

    if (updatedUser !== user) {
      setAuthState(prevState => ({ ...prevState, user: updatedUser }));

      if (updatedUser.tier !== user.tier) {
        toast({
          title: 'Subscription Updated',
          description: `Your subscription has been updated to ${updatedUser.tier} tier.`,
        });
      }
    }
  } catch (error) {
    logger.error('Subscription refresh failed:', error);
  }
};
