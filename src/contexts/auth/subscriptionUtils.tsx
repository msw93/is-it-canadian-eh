
import { User } from '@/types/auth';
import { refreshUserSubscriptionData } from './authUtils';
import { toast } from "@/components/ui/use-toast";

// Refresh the user's subscription data
export const refreshSubscriptionData = async (
  user: User | null,
  setAuthState: React.Dispatch<React.SetStateAction<{ user: User | null; isAuthInitialized: boolean }>>
) => {
  console.log('Subscription Utils: refreshSubscriptionData called for user:', user?.id || 'none');
  
  if (!user) {
    console.log('Subscription Utils: No user, skipping refreshSubscriptionData');
    return;
  }
  
  try {
    const updatedUser = await refreshUserSubscriptionData(user);
    
    if (updatedUser !== user) {
      console.log('Subscription Utils: User data updated, refreshing state with new tier:', updatedUser.tier);
      setAuthState(prevState => ({ ...prevState, user: updatedUser }));
      
      // Notify user if tier changed
      if (updatedUser.tier !== user.tier) {
        toast({
          title: "Subscription Updated",
          description: `Your subscription has been updated to ${updatedUser.tier} tier.`,
        });
      }
    } else {
      console.log('Subscription Utils: No changes detected in user data');
    }
  } catch (error) {
    console.error('Subscription Utils: Error during refresh:', error);
  }
};
