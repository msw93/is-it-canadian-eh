import React, { createContext, useState, useCallback, useEffect } from 'react';
import { toast } from "@/components/ui/use-toast";
import LoginDialog from '@/components/auth/LoginDialog';
import { supabase } from '@/integrations/supabase/client';
import { AuthContextType, User } from '@/types/auth';
import { fetchSubscriptionData, ensureSubscriptionExists, updateUserWithSubscription } from '@/services/subscription';

// Create the context
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  console.log("AuthProvider: Component rendering");
  const [user, setUser] = useState<User | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [onLoginSuccess, setOnLoginSuccess] = useState<(() => void) | undefined>(undefined);
  const [isAuthInitialized, setIsAuthInitialized] = useState(false);
  
  // Refresh the user's subscription data
  const refreshSubscriptionData = async () => {
    console.log('AuthProvider: refreshSubscriptionData called, user:', user?.id);
    if (!user) {
      console.log('AuthProvider: No user, skipping refreshSubscriptionData');
      return;
    }
    
    try {
      // First ensure subscription exists
      await ensureSubscriptionExists(user.id);
      
      // Then fetch the subscription data
      const subscriptionData = await fetchSubscriptionData(user.id);
      
      if (subscriptionData) {
        setUser(updateUserWithSubscription(user, subscriptionData));
      } else {
        console.log('AuthProvider: No subscription data found during refresh');
      }
    } catch (error) {
      console.error('AuthProvider: Error refreshing subscription data:', error);
    }
  };
  
  // Check for existing session on load
  useEffect(() => {
    console.log('AuthProvider: Initial useEffect called to check session');
    const checkSession = async () => {
      try {
        console.log('AuthProvider: Checking auth session...');
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('AuthProvider: Error checking session:', error);
          setIsAuthInitialized(true);
          return;
        }
        
        console.log('AuthProvider: Session data:', data.session ? 'Found' : 'Not found');
        
        if (data.session) {
          // Get user from Supabase session
          const { id, email } = data.session.user;
          console.log('AuthProvider: Session found for user:', id);
          
          try {
            // Ensure subscription exists
            console.log('AuthProvider: Ensuring subscription exists for session user');
            await ensureSubscriptionExists(id);
            
            // Fetch subscription data
            console.log('AuthProvider: Fetching subscription data for session user');
            const subscriptionData = await fetchSubscriptionData(id);
            
            console.log('AuthProvider: Setting user from session with subscription data');
            setUser({
              id,
              email: email || 'user@example.com',
              name: email?.split('@')[0] || 'User',
              tier: (subscriptionData?.tier as any) || 'free',
              searchesRemaining: subscriptionData?.searches_remaining || 10,
              lastResetDate: subscriptionData?.last_reset_date
            });
            
            console.log('AuthProvider: User session restored from Supabase:', id);
          } catch (subError) {
            console.error('AuthProvider: Error setting up user subscription:', subError);
            // Still set the user even if subscription setup fails
            console.log('AuthProvider: Setting user from session without subscription data due to error');
            setUser({
              id,
              email: email || 'user@example.com',
              name: email?.split('@')[0] || 'User',
              tier: 'free',
              searchesRemaining: 10
            });
          }
        } else {
          console.log('AuthProvider: No session found, user remains null');
        }
        setIsAuthInitialized(true);
      } catch (e) {
        console.error('AuthProvider: Unexpected error during session check:', e);
        setIsAuthInitialized(true);
      }
    };
    
    checkSession();
    
    // Listen for auth changes
    console.log('AuthProvider: Setting up auth state change listener');
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('AuthProvider: Auth state changed:', event, 'Session:', session ? 'exists' : 'null');
      
      if (event === 'SIGNED_IN' && session) {
        const { id, email } = session.user;
        console.log('AuthProvider: User signed in:', id);
        
        try {
          // Ensure subscription exists
          console.log('AuthProvider: Ensuring subscription exists after sign-in');
          await ensureSubscriptionExists(id);
          
          // Fetch subscription data
          console.log('AuthProvider: Fetching subscription data after sign-in');
          const subscriptionData = await fetchSubscriptionData(id);
          
          console.log('AuthProvider: Setting user after sign-in with subscription data');
          setUser({
            id,
            email: email || 'user@example.com',
            name: email?.split('@')[0] || 'User',
            tier: (subscriptionData?.tier as any) || 'free',
            searchesRemaining: subscriptionData?.searches_remaining || 10,
            lastResetDate: subscriptionData?.last_reset_date
          });
          
          console.log('AuthProvider: User state updated after sign-in:', id);
          
          // Execute callback if provided
          if (onLoginSuccess) {
            console.log('AuthProvider: Executing onLoginSuccess callback after sign-in');
            onLoginSuccess();
            setOnLoginSuccess(undefined);
          }
        } catch (subError) {
          console.error('AuthProvider: Error setting up user subscription after sign-in:', subError);
          // Still set the user even if subscription setup fails
          console.log('AuthProvider: Setting user after sign-in without subscription data due to error');
          setUser({
            id,
            email: email || 'user@example.com',
            name: email?.split('@')[0] || 'User',
            tier: 'free',
            searchesRemaining: 10
          });
          
          // Execute callback if provided
          if (onLoginSuccess) {
            console.log('AuthProvider: Executing onLoginSuccess callback despite subscription error');
            onLoginSuccess();
            setOnLoginSuccess(undefined);
          }
        }
      }
      if (event === 'SIGNED_OUT') {
        console.log('AuthProvider: User signed out, clearing state');
        setUser(null);
      }
    });
    
    return () => {
      console.log('AuthProvider: Cleaning up auth state change listener');
      authListener.subscription.unsubscribe();
    };
  }, [onLoginSuccess]);
  
  // Now let's add the auth methods
  const login = async (email: string, password: string) => {
    console.log('AuthProvider: login method called with email:', email);
    try {
      // Attempt to sign in with Supabase
      console.log('AuthProvider: Calling supabase.auth.signInWithPassword');
      const { error, data } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      console.log('AuthProvider: signInWithPassword returned. Error:', error ? 'Yes' : 'No', 'Data:', data ? 'Yes' : 'No');
      
      if (error) {
        console.error('AuthProvider: Login error:', error);
        throw error;
      }
      
      console.log('AuthProvider: Login successful, session established');
      // Note: User will be set by the auth listener
      
      toast({
        title: "Logged in successfully",
        description: "Welcome back!",
      });
      
      setIsLoginOpen(false);
      
      if (onLoginSuccess) {
        console.log('AuthProvider: Executing onLoginSuccess callback from login function');
        onLoginSuccess();
        setOnLoginSuccess(undefined);
      }
    } catch (error: any) {
      console.error("AuthProvider: Login error:", error);
      toast({
        title: "Login failed",
        description: error.message || "Invalid email or password",
        variant: "destructive",
      });
      throw error; // Re-throw so the SignIn component can handle it
    }
  };
  
  const signup = async (email: string, password: string, name: string) => {
    try {
      console.log('Attempting to signup with email:', email);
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
      
      console.log('Signup successful');
      
      toast({
        title: "Account created",
        description: "Please check your email to confirm your account.",
      });
      
      setIsLoginOpen(false);
      
      if (onLoginSuccess) {
        console.log('Executing onLoginSuccess callback from signup function');
        onLoginSuccess();
        setOnLoginSuccess(undefined);
      }
    } catch (error: any) {
      console.error("Signup error:", error);
      toast({
        title: "Signup failed",
        description: error.message || "Could not create your account",
        variant: "destructive",
      });
      throw error; // Re-throw so the SignUp component can handle it
    }
  };
  
  const logout = useCallback(async () => {
    console.log('Logging out');
    await supabase.auth.signOut();
    setUser(null);
    
    toast({
      title: "Logged out",
      description: "You've been logged out successfully",
    });
    
    // Redirect to landing page after logout
    window.location.href = '/';
  }, []);
  
  const openLogin = useCallback((onSuccess?: () => void) => {
    console.log('Opening login dialog, with callback:', !!onSuccess);
    if (onSuccess) {
      setOnLoginSuccess(() => onSuccess);
    }
    setIsLoginOpen(true);
  }, []);
  
  console.log("AuthProvider: Rendering with isLoggedIn:", !!user, "isAuthInitialized:", isAuthInitialized);
  return (
    <AuthContext.Provider value={{ 
      isLoggedIn: !!user, 
      user, 
      login, 
      signup, 
      logout,
      openLogin,
      refreshSubscriptionData,
      isAuthInitialized
    }}>
      {children}
      <LoginDialog 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)} 
        onLogin={login}
        onSignup={signup}
      />
    </AuthContext.Provider>
  );
};
