
import { User } from '@/types/auth';
import { refreshUserSubscriptionData } from './authUtils';

// Refresh the user's subscription data
export const refreshSubscriptionData = async (
  user: User | null,
  setAuthState: React.Dispatch<React.SetStateAction<{ user: User | null; isAuthInitialized: boolean }>>
) => {
  console.log('Subscription Utils: refreshSubscriptionData called');
  const updatedUser = await refreshUserSubscriptionData(user);
  if (updatedUser !== user) {
    setAuthState(prevState => ({ ...prevState, user: updatedUser }));
  }
};
