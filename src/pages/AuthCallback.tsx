
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

const AuthCallback = () => {
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        navigate('/app');
      }
    });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-500 mb-2">Finalizing login...</p>
        <div className="mt-3 h-1.5 w-24 mx-auto bg-gray-200 overflow-hidden rounded-full">
          <div className="animate-pulse h-full bg-canada-red/50 rounded-full"></div>
        </div>
      </div>
    </div>
  );
};

export default AuthCallback;
