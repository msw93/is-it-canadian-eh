
import { User } from '@/types/auth';

export interface AuthState {
  user: User | null;
  isAuthInitialized: boolean;
  isAdmin: boolean;
}

export interface AuthContextValue {
  isLoggedIn: boolean;
  isAdmin: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  openLogin: (onSuccess?: () => void) => void;
  refreshSubscriptionData: () => Promise<void>;
  isAuthInitialized: boolean;
}
