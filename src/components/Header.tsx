
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

const Header = () => {
  const { isLoggedIn, openLogin, logout, devModeLogin, isDevMode } = useAuth();
  const [isDevelopmentEnv, setIsDevelopmentEnv] = useState(false);
  
  // Ensure consistent detection of development environment
  useEffect(() => {
    // Check if we're in development mode (vite sets import.meta.env.DEV)
    const isDevEnvironment = import.meta.env.DEV === true;
    setIsDevelopmentEnv(isDevEnvironment);
    
    console.log('App environment:', isDevEnvironment ? 'Development' : 'Production');
    console.log('Auth status:', isLoggedIn ? 'Logged in' : 'Not logged in');
    console.log('Is dev mode:', isDevMode ? 'Yes' : 'No');
    console.log('Dev button should be visible:', isDevEnvironment && !isLoggedIn);
  }, [isLoggedIn, isDevMode]);

  return (
    <header className="bg-white/80 backdrop-blur-sm py-4 px-6 border-b border-gray-200 w-full">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🍁</span>
          <span className="text-xl font-semibold text-canada-red">Is It Canadian, Eh?</span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Always show dev mode button in development environment when not logged in */}
          {isDevelopmentEnv && !isLoggedIn && (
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
