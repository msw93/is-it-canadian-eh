import React, { createContext, useState, useCallback, useEffect } from 'react';
import { toast } from "@/components/ui/use-toast";
import LoginDialog from '@/components/auth/LoginDialog';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

// User type definition
export type User = {
  id: string;
  email: string;
  name: string;
  tier: 'free' | 'premium';
  searchesRemaining: number;
};

// Auth context type definition
export type AuthContextType = {
  isLoggedIn: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  openLogin: (onSuccess?: () => void) => void;
  devModeLogin: () => void;
  isDevMode: boolean;
};

// Create the context
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [onLoginSuccess, setOnLoginSuccess] = useState<(() => void) | undefined>(undefined);
  const [isDevMode, setIsDevMode] = useState(false);
  
  // Check for existing session on load
  useEffect(() => {
    const checkSession = async () => {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        // Get user from Supabase session
        const { id, email } = data.session.user;
        setUser({
          id,
          email: email || 'user@example.com',
          name: email?.split('@')[0] || 'User',
          tier: 'free',
          searchesRemaining: 5
        });
      }
    };
    
    checkSession();
    
    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        const { id, email } = session.user;
        setUser({
          id,
          email: email || 'user@example.com',
          name: email?.split('@')[0] || 'User',
          tier: 'free',
          searchesRemaining: 5
        });
      }
      if (event === 'SIGNED_OUT') {
        setUser(null);
      }
    });
    
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);
  
  const login = async (email: string, password: string) => {
    try {
      // Attempt to sign in with Supabase
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password
      });
      
      if (error) throw error;
      
      // Note: User will be set by the auth listener
      
      toast({
        title: "Logged in successfully",
        description: "Welcome back!",
      });
      
      setIsLoginOpen(false);
      
      if (onLoginSuccess) {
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
    }
  };
  
  const signup = async (email: string, password: string, name: string) => {
    try {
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
      
      toast({
        title: "Account created",
        description: "Please check your email to confirm your account.",
      });
      
      setIsLoginOpen(false);
      
      if (onLoginSuccess) {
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
    }
  };
  
  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsDevMode(false);
    
    toast({
      title: "Logged out",
      description: "You've been logged out successfully",
    });
    
    // Redirect to landing page after logout
    window.location.href = '/';
  }, []);
  
  const openLogin = useCallback((onSuccess?: () => void) => {
    if (onSuccess) {
      setOnLoginSuccess(() => onSuccess);
    }
    setIsLoginOpen(true);
  }, []);
  
  // Dev mode login - allows bypassing Supabase auth during development
  const devModeLogin = useCallback(() => {
    // Set a mock user
    setUser({
      id: 'dev-user-123',
      email: 'dev@example.com',
      name: 'Developer',
      tier: 'premium',
      searchesRemaining: 999
    });
    setIsDevMode(true);
    
    toast({
      title: "DEV MODE ACTIVE",
      description: "You're now using development mode authentication",
      variant: "default",
    });
  }, []);
  
  return (
    <AuthContext.Provider value={{ 
      isLoggedIn: !!user, 
      user, 
      login, 
      signup, 
      logout,
      openLogin,
      devModeLogin,
      isDevMode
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
