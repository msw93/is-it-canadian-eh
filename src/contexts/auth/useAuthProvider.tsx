import { useState, useEffect, useCallback, useRef } from 'react';
import { AuthState, AuthContextValue } from './types';
import { login as loginMethod, signup as signupMethod, logout as logoutMethod } from './methods';
import { initializeAuthState, setupAuthListener } from './sessionManagement';
import { refreshSubscriptionData as refreshUserSubscription } from './subscriptionUtils';

export const useAuthProvider = (): AuthContextValue & {
  isLoginOpen: boolean;
  setIsLoginOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onLoginSuccess: (() => void) | undefined;
  setOnLoginSuccess: React.Dispatch<React.SetStateAction<(() => void) | undefined>>;
} => {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthInitialized: false,
    isAdmin: false,
  });
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [onLoginSuccess, setOnLoginSuccess] = useState<(() => void) | undefined>(undefined);
  const refreshTimerRef = useRef<number | null>(null);

  const refreshSubscriptionData = async () => {
    await refreshUserSubscription(authState.user, setAuthState);
  };

  useEffect(() => {
    initializeAuthState(setAuthState);
    const authListener = setupAuthListener(setAuthState, onLoginSuccess, setOnLoginSuccess);
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [onLoginSuccess]);

  useEffect(() => {
    if (refreshTimerRef.current) {
      window.clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }

    if (authState.user) {
      refreshUserSubscription(authState.user, setAuthState);
      refreshTimerRef.current = window.setInterval(() => {
        refreshUserSubscription(authState.user, setAuthState);
      }, 30000);
    }

    return () => {
      if (refreshTimerRef.current) {
        window.clearInterval(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
    // We deliberately key on user.id only — depending on the whole user object
    // would re-create the 30s refresh timer every time the subscription tier
    // changes (which is what this effect updates).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authState.user?.id]);

  const login = async (email: string, password: string) => {
    await loginMethod(email, password, onLoginSuccess, setIsLoginOpen);
    setOnLoginSuccess(undefined);
  };

  const signup = async (email: string, password: string, name: string) => {
    await signupMethod(email, password, name, onLoginSuccess, setIsLoginOpen);
    setOnLoginSuccess(undefined);
  };

  const logout = useCallback(async () => {
    await logoutMethod();
    setAuthState(prev => ({ ...prev, user: null, isAdmin: false }));
  }, []);

  const openLogin = useCallback((onSuccess?: () => void) => {
    if (onSuccess) {
      setOnLoginSuccess(() => onSuccess);
    }
    setIsLoginOpen(true);
  }, []);

  return {
    isLoggedIn: !!authState.user,
    isAdmin: authState.isAdmin,
    user: authState.user,
    login,
    signup,
    logout,
    openLogin,
    refreshSubscriptionData,
    isAuthInitialized: authState.isAuthInitialized,
    isLoginOpen,
    setIsLoginOpen,
    onLoginSuccess,
    setOnLoginSuccess,
  };
};
