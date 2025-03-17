
import { SubscriptionTier } from '@/services/openai';

export type User = {
  id: string;
  email: string;
  name: string;
  tier: SubscriptionTier;
  searchesRemaining: number;
  lastResetDate?: string;
};

export type AuthContextType = {
  isLoggedIn: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  openLogin: (onSuccess?: () => void) => void;
  refreshSubscriptionData: () => Promise<void>;
};
