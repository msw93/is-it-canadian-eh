
export interface User {
  id: string;
  email: string;
  name: string;
  tier: 'free' | 'premium';
  searchesRemaining: number;
  lastResetDate?: string;
}

export interface AuthContextType {
  isLoggedIn: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  openLogin: (onSuccess?: () => void) => void;
  refreshSubscriptionData: () => Promise<void>;
  isAuthInitialized: boolean;
}
