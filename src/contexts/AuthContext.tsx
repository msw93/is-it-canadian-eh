
import React, { createContext, useState, useCallback } from 'react';
import { toast } from "@/components/ui/use-toast";
import LoginDialog from '@/components/auth/LoginDialog';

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
};

// Create the context
export const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [onLoginSuccess, setOnLoginSuccess] = useState<(() => void) | undefined>(undefined);
  
  const login = async (email: string, password: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock user data
      setUser({
        id: '1',
        email,
        name: email.split('@')[0],
        tier: 'free',
        searchesRemaining: 5
      });
      
      toast({
        title: "Logged in successfully",
        description: "Welcome back!",
      });
      
      setIsLoginOpen(false);
      
      if (onLoginSuccess) {
        onLoginSuccess();
        setOnLoginSuccess(undefined);
      }
    } catch (error) {
      toast({
        title: "Login failed",
        description: "Invalid email or password",
        variant: "destructive",
      });
    }
  };
  
  const signup = async (email: string, password: string, name: string) => {
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Mock user data
      setUser({
        id: '1',
        email,
        name: name || email.split('@')[0],
        tier: 'free',
        searchesRemaining: 5
      });
      
      toast({
        title: "Account created",
        description: "Welcome to Is It Canadian, Eh?",
      });
      
      setIsLoginOpen(false);
      
      if (onLoginSuccess) {
        onLoginSuccess();
        setOnLoginSuccess(undefined);
      }
    } catch (error) {
      toast({
        title: "Signup failed",
        description: "Could not create your account",
        variant: "destructive",
      });
    }
  };
  
  const logout = useCallback(() => {
    setUser(null);
    toast({
      title: "Logged out",
      description: "You've been logged out successfully",
    });
  }, []);
  
  const openLogin = useCallback((onSuccess?: () => void) => {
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
      openLogin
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
