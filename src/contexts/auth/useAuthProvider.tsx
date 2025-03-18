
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
  console.log("useAuthProvider: Hook initializing");
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthInitialized: false
  });
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [onLoginSuccess, setOnLoginSuccess] = useState<(() => void) | undefined>(undefined);
  const refreshTimerRef = useRef<number | null>(null);
  
  // Refresh the user's subscription data
  const refreshSubscriptionData = async () => {
    console.log('useAuthProvider: Manual subscription data refresh requested');
    await refreshUserSubscription(authState.user, setAuthState);
  };
  
  // Check for existing session on load and set up auth listener
  useEffect(() => {
    console.log('useAuthProvider: Initial useEffect called to check session');
    
    // Initialize auth state
    initializeAuthState(setAuthState);
    
    // Set up auth state change listener
    const authListener = setupAuthListener(setAuthState, onLoginSuccess, setOnLoginSuccess);
    
    return () => {
      console.log('useAuthProvider: Cleaning up auth state change listener');
      authListener.subscription.unsubscribe();
    };
  }, [onLoginSuccess]);

  // Set up a periodic refresh of subscription data when user is logged in
  useEffect(() => {
    console.log('useAuthProvider: Subscription refresh effect triggered, user:', authState.user?.id || 'none');
    
    // Clear any existing timer
    if (refreshTimerRef.current) {
      console.log('useAuthProvider: Clearing existing refresh timer');
      window.clearInterval(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
    
    // Only set up periodic refresh if user is logged in
    if (authState.user) {
      console.log('useAuthProvider: Setting up periodic subscription refresh');
      
      // Do an immediate refresh
      refreshUserSubscription(authState.user, setAuthState);
      
      // Set up periodic refresh every 30 seconds
      refreshTimerRef.current = window.setInterval(() => {
        console.log('useAuthProvider: Running periodic subscription refresh');
        refreshUserSubscription(authState.user, setAuthState);
      }, 30000); // 30 seconds
    }
    
    // Clean up on unmount or when user state changes
    return () => {
      if (refreshTimerRef.current) {
        console.log('useAuthProvider: Cleaning up subscription refresh timer');
        window.clearInterval(refreshTimerRef.current);
        refreshTimerRef.current = null;
      }
    };
  }, [authState.user?.id]); // Only re-run if user ID changes (login/logout)
  
  // Login method
  const login = async (email: string, password: string) => {
    await loginMethod(email, password, onLoginSuccess, setIsLoginOpen);
    setOnLoginSuccess(undefined);
  };
  
  // Signup method
  const signup = async (email: string, password: string, name: string) => {
    await signupMethod(email, password, name, onLoginSuccess, setIsLoginOpen);
    setOnLoginSuccess(undefined);
  };
  
  // Logout method
  const logout = useCallback(async () => {
    await logoutMethod();
    setAuthState(prev => ({ ...prev, user: null }));
  }, []);
  
  // Open login dialog
  const openLogin = useCallback((onSuccess?: () => void) => {
    console.log('useAuthProvider: Opening login dialog, with callback:', !!onSuccess);
    if (onSuccess) {
      setOnLoginSuccess(() => onSuccess);
    }
    setIsLoginOpen(true);
  }, []);
  
  console.log("useAuthProvider: Hook completed with isLoggedIn:", !!authState.user, "isAuthInitialized:", authState.isAuthInitialized);
  
  return {
    isLoggedIn: !!authState.user,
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
    setOnLoginSuccess
  };
};
