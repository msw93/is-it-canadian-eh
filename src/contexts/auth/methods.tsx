
import { supabase } from '@/integrations/supabase/client';
import { toast } from "@/components/ui/use-toast";
import { User } from '@/types/auth';
import { ensureSubscriptionExists } from '@/services/subscription';
import { handleAuthError, createUserFromSession } from './authUtils';

// Login method
export const login = async (
  email: string, 
  password: string,
  onSuccess?: () => void,
  setIsLoginOpen?: (isOpen: boolean) => void,
) => {
  console.log('Auth Methods: login method called with email:', email);
  try {
    // Attempt to sign in with Supabase
    console.log('Auth Methods: Calling supabase.auth.signInWithPassword');
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    
    if (error) {
      handleAuthError(error, "Login");
      throw error;
    }
    
    console.log('Auth Methods: Login successful, session established');
    
    toast({
      title: "Logged in successfully",
      description: "Welcome back!",
    });
    
    if (setIsLoginOpen) {
      setIsLoginOpen(false);
    }
    
    if (onSuccess) {
      console.log('Auth Methods: Executing onLoginSuccess callback from login function');
      onSuccess();
    }
  } catch (error: any) {
    handleAuthError(error, "Login");
    throw error; // Re-throw so the SignIn component can handle it
  }
};

// Signup method
export const signup = async (
  email: string, 
  password: string, 
  name: string,
  onSuccess?: () => void,
  setIsLoginOpen?: (isOpen: boolean) => void,
) => {
  try {
    console.log('Auth Methods: Attempting to signup with email:', email);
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
    
    console.log('Auth Methods: Signup successful');
    
    toast({
      title: "Account created",
      description: "Please check your email to confirm your account.",
    });
    
    if (setIsLoginOpen) {
      setIsLoginOpen(false);
    }
    
    if (onSuccess) {
      console.log('Auth Methods: Executing onLoginSuccess callback from signup function');
      onSuccess();
    }
  } catch (error: any) {
    handleAuthError(error, "Signup");
    throw error; // Re-throw so the SignUp component can handle it
  }
};

// Logout method
export const logout = async () => {
  console.log('Auth Methods: Logging out');
  await supabase.auth.signOut();
  
  toast({
    title: "Logged out",
    description: "You've been logged out successfully",
  });
  
  // Redirect to landing page after logout
  window.location.href = '/';
};
