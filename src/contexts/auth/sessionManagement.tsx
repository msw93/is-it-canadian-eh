
import { supabase } from '@/integrations/supabase/client';
import { User } from '@/types/auth';
import { AuthState } from './types';
import { ensureSubscriptionExists } from '@/services/subscription';
import { createUserFromSession } from './authUtils';

// Initialize auth state when app loads
export const initializeAuthState = async (
  setAuthState: React.Dispatch<React.SetStateAction<AuthState>>
) => {
  try {
    console.log('Session Management: Checking auth session...');
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      console.error('Session Management: Error checking session:', error);
      setAuthState(prev => ({ ...prev, isAuthInitialized: true }));
      return;
    }
    
    console.log('Session Management: Session data:', data.session ? 'Found' : 'Not found');
    
    if (data.session) {
      // Get user from Supabase session
      const { id } = data.session.user;
      console.log('Session Management: Session found for user:', id);
      
      try {
        // Ensure subscription exists
        console.log('Session Management: Ensuring subscription exists for session user');
        await ensureSubscriptionExists(id);
        
        // Create user from session data
        const user = await createUserFromSession(data.session);
        setAuthState({ user, isAuthInitialized: true });
        
        console.log('Session Management: User session restored from Supabase:', id);
      } catch (subError) {
        console.error('Session Management: Error setting up user subscription:', subError);
        // Still set the user even if subscription setup fails
        const user = await createUserFromSession(data.session);
        setAuthState({ user, isAuthInitialized: true });
      }
    } else {
      console.log('Session Management: No session found, user remains null');
      setAuthState(prev => ({ ...prev, isAuthInitialized: true }));
    }
  } catch (e) {
    console.error('Session Management: Unexpected error during session check:', e);
    setAuthState(prev => ({ ...prev, isAuthInitialized: true }));
  }
};

// Set up auth state change listener
export const setupAuthListener = (
  setAuthState: React.Dispatch<React.SetStateAction<AuthState>>,
  onLoginSuccess: (() => void) | undefined,
  setOnLoginSuccess: React.Dispatch<React.SetStateAction<(() => void) | undefined>>
) => {
  console.log('Session Management: Setting up auth state change listener');
  
  const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
    console.log('Session Management: Auth state changed:', event, 'Session:', session ? 'exists' : 'null');
    
    if (event === 'SIGNED_IN' && session) {
      const { id } = session.user;
      console.log('Session Management: User signed in:', id);
      
      try {
        // Ensure subscription exists
        console.log('Session Management: Ensuring subscription exists after sign-in');
        await ensureSubscriptionExists(id);
        
        // Create user from session
        const user = await createUserFromSession(session);
        setAuthState(prev => ({ ...prev, user, isAuthInitialized: true }));
        
        console.log('Session Management: User state updated after sign-in:', id);
        
        // Execute callback if provided
        if (onLoginSuccess) {
          console.log('Session Management: Executing onLoginSuccess callback after sign-in');
          onLoginSuccess();
          setOnLoginSuccess(undefined);
        }
      } catch (subError) {
        console.error('Session Management: Error after sign-in:', subError);
        // Still set the user even if subscription setup fails
        const user = await createUserFromSession(session);
        setAuthState(prev => ({ ...prev, user, isAuthInitialized: true }));
        
        // Execute callback if provided
        if (onLoginSuccess) {
          console.log('Session Management: Executing onLoginSuccess callback despite error');
          onLoginSuccess();
          setOnLoginSuccess(undefined);
        }
      }
    }
    if (event === 'SIGNED_OUT') {
      console.log('Session Management: User signed out, clearing state');
      setAuthState(prev => ({ ...prev, user: null, isAuthInitialized: true }));
    }
  });
  
  return authListener;
};
