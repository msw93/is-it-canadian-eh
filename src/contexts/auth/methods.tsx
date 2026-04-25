import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/components/ui/use-toast';
import { handleAuthError } from './authUtils';

export const login = async (
  email: string,
  password: string,
  onSuccess?: () => void,
  setIsLoginOpen?: (isOpen: boolean) => void,
) => {
  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      handleAuthError(error, 'Login');
      throw error;
    }

    toast({ title: 'Logged in successfully', description: 'Welcome back!' });

    setIsLoginOpen?.(false);
    onSuccess?.();
  } catch (error) {
    handleAuthError(error, 'Login');
    throw error;
  }
};

export const signup = async (
  email: string,
  password: string,
  name: string,
  onSuccess?: () => void,
  setIsLoginOpen?: (isOpen: boolean) => void,
) => {
  try {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });
    if (error) throw error;

    toast({
      title: 'Account created',
      description: 'Please check your email to confirm your account.',
    });

    setIsLoginOpen?.(false);
    onSuccess?.();
  } catch (error) {
    handleAuthError(error, 'Signup');
    throw error;
  }
};

export const logout = async () => {
  await supabase.auth.signOut();
  toast({
    title: 'Logged out',
    description: "You've been logged out successfully",
  });
  window.location.href = '/';
};
