
import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from "@/components/ui/use-toast";
import { User } from '@/types/auth';
import { ensureSubscriptionExists } from '@/services/subscription';
import { AuthState, AuthContextValue } from './types';
import { refreshUserSubscriptionData, handleAuthError, createUserFromSession } from './authUtils';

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
  
  // Refresh the user's subscription data
  const refreshSubscriptionData = async () => {
    console.log('useAuthProvider: refreshSubscriptionData called');
    const updatedUser = await refreshUserSubscriptionData(authState.user);
    if (updatedUser !== authState.user) {
      setAuthState(prevState => ({ ...prevState, user: updatedUser }));
    }
  };
  
  // Check for existing session on load
  useEffect(() => {
    console.log('useAuthProvider: Initial useEffect called to check session');
    const checkSession = async () => {
      try {
        console.log('useAuthProvider: Checking auth session...');
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('useAuthProvider: Error checking session:', error);
          setAuthState(prev => ({ ...prev, isAuthInitialized: true }));
          return;
        }
        
        console.log('useAuthProvider: Session data:', data.session ? 'Found' : 'Not found');
        
        if (data.session) {
          // Get user from Supabase session
          const { id } = data.session.user;
          console.log('useAuthProvider: Session found for user:', id);
          
          try {
            // Ensure subscription exists
            console.log('useAuthProvider: Ensuring subscription exists for session user');
            await ensureSubscriptionExists(id);
            
            // Create user from session data
            const user = await createUserFromSession(data.session);
            setAuthState({ user, isAuthInitialized: true });
            
            console.log('useAuthProvider: User session restored from Supabase:', id);
          } catch (subError) {
            console.error('useAuthProvider: Error setting up user subscription:', subError);
            // Still set the user even if subscription setup fails
            const user = await createUserFromSession(data.session);
            setAuthState({ user, isAuthInitialized: true });
          }
        } else {
          console.log('useAuthProvider: No session found, user remains null');
          setAuthState(prev => ({ ...prev, isAuthInitialized: true }));
        }
      } catch (e) {
        console.error('useAuthProvider: Unexpected error during session check:', e);
        setAuthState(prev => ({ ...prev, isAuthInitialized: true }));
      }
    };
    
    checkSession();
    
    // Listen for auth changes
    console.log('useAuthProvider: Setting up auth state change listener');
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('useAuthProvider: Auth state changed:', event, 'Session:', session ? 'exists' : 'null');
      
      if (event === 'SIGNED_IN' && session) {
        const { id } = session.user;
        console.log('useAuthProvider: User signed in:', id);
        
        try {
          // Ensure subscription exists
          console.log('useAuthProvider: Ensuring subscription exists after sign-in');
          await ensureSubscriptionExists(id);
          
          // Create user from session
          const user = await createUserFromSession(session);
          setAuthState(prev => ({ ...prev, user }));
          
          console.log('useAuthProvider: User state updated after sign-in:', id);
          
          // Execute callback if provided
          if (onLoginSuccess) {
            console.log('useAuthProvider: Executing onLoginSuccess callback after sign-in');
            onLoginSuccess();
            setOnLoginSuccess(undefined);
          }
        } catch (subError) {
          console.error('useAuthProvider: Error after sign-in:', subError);
          // Still set the user even if subscription setup fails
          const user = await createUserFromSession(session);
          setAuthState(prev => ({ ...prev, user }));
          
          // Execute callback if provided
          if (onLoginSuccess) {
            console.log('useAuthProvider: Executing onLoginSuccess callback despite error');
            onLoginSuccess();
            setOnLoginSuccess(undefined);
          }
        }
      }
      if (event === 'SIGNED_OUT') {
        console.log('useAuthProvider: User signed out, clearing state');
        setAuthState(prev => ({ ...prev, user: null }));
      }
    });
    
    return () => {
      console.log('useAuthProvider: Cleaning up auth state change listener');
      authListener.subscription.unsubscribe();
    };
  }, [onLoginSuccess]);
  
  // Login method
  const login = async (email: string, password: string) => {
    console.log('useAuthProvider: login method called with email:', email);
    try {
      // Attempt to sign in with Supabase
      console.log('useAuthProvider: Calling supabase.auth.signInWithPassword');
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) {
        handleAuthError(error, "Login");
        throw error;
      }
      
      console.log('useAuthProvider: Login successful, session established');
      
      toast({
        title: "Logged in successfully",
        description: "Welcome back!",
      });
      
      setIsLoginOpen(false);
      
      if (onLoginSuccess) {
        console.log('useAuthProvider: Executing onLoginSuccess callback from login function');
        onLoginSuccess();
        setOnLoginSuccess(undefined);
      }
    } catch (error: any) {
      handleAuthError(error, "Login");
      throw error; // Re-throw so the SignIn component can handle it
    }
  };
  
  // Signup method
  const signup = async (email: string, password: string, name: string) => {
    try {
      console.log('useAuthProvider: Attempting to signup with email:', email);
      // Sign up with Supabase
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name
          }
        }
      });
      
      if (error) throw error;
      
      console.log('useAuthProvider: Signup successful');
      
      toast({
        title: "Account created",
        description: "Please check your email to confirm your account.",
      });
      
      setIsLoginOpen(false);
      
      if (onLoginSuccess) {
        console.log('useAuthProvider: Executing onLoginSuccess callback from signup function');
        onLoginSuccess();
        setOnLoginSuccess(undefined);
      }
    } catch (error: any) {
      handleAuthError(error, "Signup");
      throw error; // Re-throw so the SignUp component can handle it
    }
  };
  
  // Logout method
  const logout = useCallback(async () => {
    console.log('useAuthProvider: Logging out');
    await supabase.auth.signOut();
    setAuthState(prev => ({ ...prev, user: null }));
    
    toast({
      title: "Logged out",
      description: "You've been logged out successfully",
    });
    
    // Redirect to landing page after logout
    window.location.href = '/';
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
