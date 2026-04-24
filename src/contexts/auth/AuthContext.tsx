import React, { createContext } from 'react';
import LoginDialog from '@/components/auth/LoginDialog';
import { AuthContextValue } from './types';
import { useAuthProvider } from './useAuthProvider';

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const auth = useAuthProvider();
  const {
    isLoggedIn, isAdmin, user, login, signup, logout,
    openLogin, refreshSubscriptionData, isAuthInitialized,
    isLoginOpen, setIsLoginOpen,
  } = auth;

  return (
    <AuthContext.Provider value={{
      isLoggedIn,
      isAdmin,
      user,
      login,
      signup,
      logout,
      openLogin,
      refreshSubscriptionData,
      isAuthInitialized,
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
