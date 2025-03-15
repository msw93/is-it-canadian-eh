
import React from 'react';
import { CircleUser, Camera, Menu, LogOut } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu";

const Header: React.FC = () => {
  const location = useLocation();
  const { isLoggedIn, user, logout, openLogin } = useAuth();
  
  return (
    <header className="relative z-10 w-full py-4 px-4 md:px-6 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="flex items-center space-x-2">
        <Link to="/" className="text-canada-red font-semibold text-lg tracking-tight">
          Is It Canadian, Eh?
        </Link>
      </div>
      
      <NavigationMenu className="hidden md:flex">
        <NavigationMenuList>
          <NavigationMenuItem>
            <Link to="/">
              <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                Home
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <Link to="/pricing">
              <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                Pricing
              </NavigationMenuLink>
            </Link>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
      
      <div className="flex items-center space-x-3">
        <Button variant="ghost" size="icon" asChild className="rounded-full text-gray-600 hover:text-canada-red transition-colors">
          <Link to="/">
            <Camera className="h-5 w-5" />
          </Link>
        </Button>
        
        {isLoggedIn ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full text-gray-600 hover:text-canada-red transition-colors">
                <CircleUser className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span>{user?.name}</span>
                  <span className="text-xs text-gray-500">{user?.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 mr-2">
                  {user?.tier === 'premium' ? 'Premium' : 'Free'}
                </span>
                {user?.tier === 'premium' ? 'Unlimited searches' : `${user?.searchesRemaining} searches left`}
              </DropdownMenuItem>
              <DropdownMenuItem>
                My saved products
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout}>
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button 
            variant="outline" 
            size="sm" 
            className="hidden md:flex" 
            onClick={() => openLogin()}
          >
            Log In
          </Button>
        )}
      </div>
    </header>
  );
};

export default Header;
