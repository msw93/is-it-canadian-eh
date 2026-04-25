
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';

const Header = () => {
  console.log("Header: Component rendering");
  const { isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  console.log("Header: Current auth state - isLoggedIn:", isLoggedIn);

  const handleLogin = () => {
    console.log("Header: handleLogin called, navigating to sign-in");
    navigate('/sign-in');
  };

  const handleLogout = () => {
    console.log("Header: handleLogout called");
    logout();
  };

  return (
    <header className="bg-white/80 backdrop-blur-sm py-4 px-6 border-b border-gray-200 w-full">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <img src="/favicon.svg" alt="" aria-hidden="true" className="h-8 w-8" />
          <span className="text-xl font-semibold text-canada-red">Is It Canadian, Eh?</span>
        </Link>

        <div className="flex items-center gap-4">
          {isLoggedIn ? (
            <>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('/history')}
                className="text-gray-700 hover:text-canada-red"
              >
                History
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="text-gray-700 hover:text-canada-red"
              >
                Logout
              </Button>
            </>
          ) : (
            <Button 
              variant="outline" 
              size="sm" 
              onClick={handleLogin}
              className="border-canada-red text-canada-red hover:bg-canada-red/10"
            >
              Login
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
