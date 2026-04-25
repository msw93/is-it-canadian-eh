import { supabase } from '@/integrations/supabase/client';
import { AuthState } from './types';
import { ensureSubscriptionExists } from '@/services/subscription';
import { createUserFromSession, fetchIsAdmin } from './authUtils';
import { logger } from '@/lib/logger';

export const initializeAuthState = async (
  setAuthState: React.Dispatch<React.SetStateAction<AuthState>>
) => {
  try {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      logger.error('Session check failed:', error);
      setAuthState(prev => ({ ...prev, isAuthInitialized: true }));
      return;
    }

    if (!data.session) {
      setAuthState(prev => ({ ...prev, isAuthInitialized: true }));
      return;
    }

    const { id } = data.session.user;

    try {
      await ensureSubscriptionExists(id);
    } catch (subError) {
      logger.error('Subscription setup failed during init:', subError);
    }

    const [user, isAdmin] = await Promise.all([
      createUserFromSession(data.session),
      fetchIsAdmin(id),
    ]);
    setAuthState({ user, isAuthInitialized: true, isAdmin });
  } catch (e) {
    logger.error('Unexpected error during session check:', e);
    setAuthState(prev => ({ ...prev, isAuthInitialized: true }));
  }
};

export const setupAuthListener = (
  setAuthState: React.Dispatch<React.SetStateAction<AuthState>>,
  onLoginSuccess: (() => void) | undefined,
  setOnLoginSuccess: React.Dispatch<React.SetStateAction<(() => void) | undefined>>
) => {
  const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
    if (event === 'SIGNED_IN' && session) {
      const { id } = session.user;

      try {
        await ensureSubscriptionExists(id);
      } catch (subError) {
        logger.error('Subscription setup failed after sign-in:', subError);
      }

      const [user, isAdmin] = await Promise.all([
        createUserFromSession(session),
        fetchIsAdmin(id),
      ]);
      setAuthState(prev => ({ ...prev, user, isAdmin, isAuthInitialized: true }));

      if (onLoginSuccess) {
        onLoginSuccess();
        setOnLoginSuccess(undefined);
      }
    }

    if (event === 'SIGNED_OUT') {
      setAuthState({ user: null, isAdmin: false, isAuthInitialized: true });
    }
  });

  return authListener;
};
