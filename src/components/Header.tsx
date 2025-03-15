
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

const Header = () => {
  const { isLoggedIn, openLogin, logout, devModeLogin, isDevMode } = useAuth();
  const [isDev, setIsDev] = useState(false);
  
  // Check if we're in development mode
  useEffect(() => {
    // Check if we're in development mode (vite sets import.meta.env.DEV)
    setIsDev(import.meta.env.DEV);
    console.log('App environment:', import.meta.env.DEV ? 'Development' : 'Production');
    console.log('Auth status:', isLoggedIn ? 'Logged in' : 'Not logged in');
    console.log('Is dev mode:', isDevMode ? 'Yes' : 'No');
  }, [isLoggedIn, isDevMode]);

  return (
    <header className="bg-white/80 backdrop-blur-sm py-4 px-6 border-b border-gray-200 w-full">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🍁</span>
          <span className="text-xl font-semibold text-canada-red">Is It Canadian, Eh?</span>
        </Link>

        <div className="flex items-center gap-2">
          {isDev && !isLoggedIn && (
            <Button 
              variant="outline" 
              size="sm"
              className="border-amber-500 text-amber-700 hover:bg-amber-50"
              onClick={() => {
                console.log('Activating Dev Mode Login');
                devModeLogin();
              }}
            >
              Dev Login
            </Button>
          )}
          
          {isLoggedIn ? (
            <Button variant="ghost" size="sm" onClick={logout}>
              {isDevMode ? 'Exit Dev Mode' : 'Logout'}
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={() => openLogin()}>
              Login
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
