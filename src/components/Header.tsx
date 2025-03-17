
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { Link, useNavigate } from 'react-router-dom';

const Header = () => {
  const { isLoggedIn, openLogin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogin = () => {
    console.log("Header: handleLogin called");
    openLogin(() => {
      console.log("Login callback executed, navigating to /app");
      // Fixed: Use replace to avoid history stack issues
      navigate('/app', { replace: true });
    });
  };

  return (
    <header className="bg-white/80 backdrop-blur-sm py-4 px-6 border-b border-gray-200 w-full">
      <div className="flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-2xl">🍁</span>
          <span className="text-xl font-semibold text-canada-red">Is It Canadian, Eh?</span>
        </Link>

        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <Button variant="ghost" size="sm" onClick={logout}>
              Logout
            </Button>
          ) : (
            <Button variant="outline" size="sm" onClick={handleLogin}>
              Login
            </Button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
