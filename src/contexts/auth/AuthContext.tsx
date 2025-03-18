
import React, { createContext } from 'react';
import LoginDialog from '@/components/auth/LoginDialog';
import { AuthContextValue } from './types';
import { useAuthProvider } from './useAuthProvider';

// Create the context
export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// Auth provider component
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  console.log("AuthProvider: Component rendering");
  
  const auth = useAuthProvider();
  const { 
    isLoggedIn, user, login, signup, logout, 
    openLogin, refreshSubscriptionData, isAuthInitialized,
    isLoginOpen, setIsLoginOpen, onLoginSuccess
  } = auth;
  
  console.log("AuthProvider: Rendering with isLoggedIn:", isLoggedIn, "isAuthInitialized:", isAuthInitialized);
  
  return (
    <AuthContext.Provider value={{ 
      isLoggedIn, 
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
