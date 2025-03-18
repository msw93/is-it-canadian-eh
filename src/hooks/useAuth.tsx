
import { useContext } from 'react';
import { AuthContext } from '@/contexts/auth/AuthContext';
import { AuthContextValue } from '@/contexts/auth/types';

export const useAuth = () => {
  console.log("useAuth: Hook called");
  const context = useContext(AuthContext);
  if (context === undefined) {
    console.error("useAuth: Hook used outside of AuthProvider!");
    throw new Error("useAuth must be used within an AuthProvider");
  }
  console.log("useAuth: Returning auth context, isLoggedIn:", context.isLoggedIn, "isAuthInitialized:", context.isAuthInitialized);
  return context as AuthContextValue;
};

export { AuthContext, AuthProvider } from '@/contexts/auth/AuthContext';
