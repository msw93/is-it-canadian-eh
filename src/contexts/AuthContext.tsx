
import React, { createContext, useState, useCallback, useEffect } from 'react';
import { toast } from "@/components/ui/use-toast";
import LoginDialog from '@/components/auth/LoginDialog';
import { supabase } from '@/integrations/supabase/client';
import { SubscriptionTier } from '@/services/openai';

// User type definition with updated subscription information
export type User = {
  id: string;
  email: string;
  name: string;
  tier: SubscriptionTier;
  searchesRemaining: number;
  lastResetDate?: string;
};

// Auth context type definition
export type AuthContextType = {
  isLoggedIn: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  openLogin: (onSuccess?: () => void) => void;
  refreshSubscriptionData: () => Promise<void>;
};

// Create the context
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [onLoginSuccess, setOnLoginSuccess] = useState<(() => void) | undefined>(undefined);
  
  // Fetch subscription data for a user
  const fetchSubscriptionData = async (userId: string) => {
    try {
      console.log('Fetching subscription data for user:', userId);
      const { data, error } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching subscription data:', error);
        return null;
      }
      
      console.log('Subscription data found:', data);
      return data;
    } catch (error) {
      console.error('Unexpected error fetching subscription data:', error);
      return null;
    }
  };
  
  // Create default subscription if none exists
  const ensureSubscriptionExists = async (userId: string) => {
    try {
      // Check if subscription exists
      console.log('Checking if subscription exists for user:', userId);
      const { data, error } = await supabase
        .from('user_subscriptions')
        .select('id')
        .eq('user_id', userId);
        
      if (error) {
        console.error('Error checking subscription:', error);
        return;
      }
      
      // If no subscription found, create default one
      if (!data || data.length === 0) {
        console.log('Creating default subscription for user:', userId);
        const { error: insertError } = await supabase
          .from('user_subscriptions')
          .insert({
            user_id: userId,
            tier: 'free',
            searches_remaining: 10
          });
          
        if (insertError) {
          console.error('Error creating subscription:', insertError);
        } else {
          console.log('Default subscription created successfully');
        }
      } else {
        console.log('Subscription already exists for user');
      }
    } catch (error) {
      console.error('Error in ensureSubscriptionExists:', error);
    }
  };
  
  // Refresh the user's subscription data
  const refreshSubscriptionData = async () => {
    if (!user) return;
    
    try {
      console.log('Refreshing subscription data for user:', user.id);
      // First ensure subscription exists
      await ensureSubscriptionExists(user.id);
      
      // Then fetch the subscription data
      const subscriptionData = await fetchSubscriptionData(user.id);
      
      if (subscriptionData) {
        const tier = subscriptionData.tier as SubscriptionTier;
        setUser({
          ...user,
          tier,
          searchesRemaining: subscriptionData.searches_remaining,
          lastResetDate: subscriptionData.last_reset_date
        });
        console.log('User subscription data updated:', tier, subscriptionData.searches_remaining);
      }
    } catch (error) {
      console.error('Error refreshing subscription data:', error);
    }
  };
  
  // Check for existing session on load
  useEffect(() => {
    const checkSession = async () => {
      try {
        console.log('Checking auth session...');
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('Error checking session:', error);
          return;
        }
        
        console.log('Session data:', data.session ? 'Found' : 'Not found');
        
        if (data.session) {
          // Get user from Supabase session
          const { id, email } = data.session.user;
          
          try {
            // Ensure subscription exists
            await ensureSubscriptionExists(id);
            
            // Fetch subscription data
            const subscriptionData = await fetchSubscriptionData(id);
            
            setUser({
              id,
              email: email || 'user@example.com',
              name: email?.split('@')[0] || 'User',
              tier: (subscriptionData?.tier as SubscriptionTier) || 'free',
              searchesRemaining: subscriptionData?.searches_remaining || 10,
              lastResetDate: subscriptionData?.last_reset_date
            });
            
            console.log('User session restored from Supabase:', id);
          } catch (subError) {
            console.error('Error setting up user subscription:', subError);
            // Still set the user even if subscription setup fails
            setUser({
              id,
              email: email || 'user@example.com',
              name: email?.split('@')[0] || 'User',
              tier: 'free',
              searchesRemaining: 10
            });
          }
        }
      } catch (e) {
        console.error('Unexpected error during session check:', e);
      }
    };
    
    checkSession();
    
    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('Auth state changed:', event);
      
      if (event === 'SIGNED_IN' && session) {
        const { id, email } = session.user;
        
        try {
          // Ensure subscription exists
          await ensureSubscriptionExists(id);
          
          // Fetch subscription data
          const subscriptionData = await fetchSubscriptionData(id);
          
          setUser({
            id,
            email: email || 'user@example.com',
            name: email?.split('@')[0] || 'User',
            tier: (subscriptionData?.tier as SubscriptionTier) || 'free',
            searchesRemaining: subscriptionData?.searches_remaining || 10,
            lastResetDate: subscriptionData?.last_reset_date
          });
          
          console.log('User signed in, state updated:', id);
          
          // Execute callback if provided
          if (onLoginSuccess) {
            console.log('Executing onLoginSuccess callback');
            onLoginSuccess();
            setOnLoginSuccess(undefined);
          }
        } catch (subError) {
          console.error('Error setting up user subscription after sign-in:', subError);
          // Still set the user even if subscription setup fails
          setUser({
            id,
            email: email || 'user@example.com',
            name: email?.split('@')[0] || 'User',
            tier: 'free',
            searchesRemaining: 10
          });
          
          // Execute callback if provided
          if (onLoginSuccess) {
            console.log('Executing onLoginSuccess callback despite subscription error');
            onLoginSuccess();
            setOnLoginSuccess(undefined);
          }
        }
      }
      if (event === 'SIGNED_OUT') {
        console.log('User signed out, clearing state');
        setUser(null);
      }
    });
    
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [onLoginSuccess]);
  
  const login = async (email: string, password: string) => {
    try {
      console.log('Attempting to login with email:', email);
      // Attempt to sign in with Supabase
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) throw error;
      
      console.log('Login successful');
      // Note: User will be set by the auth listener
      
      toast({
        title: "Logged in successfully",
        description: "Welcome back!",
      });
      
      setIsLoginOpen(false);
      
      if (onLoginSuccess) {
        console.log('Executing onLoginSuccess callback from login function');
        onLoginSuccess();
        setOnLoginSuccess(undefined);
      }
    } catch (error: any) {
      console.error("Login error:", error);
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
  
  return (
    <AuthContext.Provider value={{ 
      isLoggedIn: !!user, 
      user, 
      login, 
      signup, 
      logout,
      openLogin,
      refreshSubscriptionData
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
