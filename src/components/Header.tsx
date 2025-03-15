
import React, { useState, useEffect } from 'react';
import { Camera, Menu, LogOut, CreditCard } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Link, useLocation, useNavigate } from 'react-router-dom';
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
import { useAuth } from '@/hooks/useAuth';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isLoggedIn, user, logout } = useAuth();
  
  const handleSignOut = async () => {
    await logout();
    navigate('/');
  };

  // In a real app, this would be fetched from a database
  const userTier = isLoggedIn ? user?.tier || 'free' : null;
  const searchesRemaining = user?.searchesRemaining || 5;
  
  return (
    <header className="relative z-10 w-full py-4 px-4 md:px-6 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="flex items-center space-x-2">
        <Link to={isLoggedIn ? "/app" : "/"} className="text-canada-red font-semibold text-lg tracking-tight">
          Is It Canadian, Eh?
        </Link>
      </div>
      
      <NavigationMenu className="hidden md:flex">
        <NavigationMenuList>
          {isLoggedIn && (
            <NavigationMenuItem>
              <Link to="/app">
                <NavigationMenuLink className={navigationMenuTriggerStyle()}>
                  Dashboard
                </NavigationMenuLink>
              </Link>
            </NavigationMenuItem>
          )}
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
        {isLoggedIn && userTier === 'free' && (
          <Button 
            onClick={() => navigate('/pricing')} 
            variant="outline"
            size="sm"
            className="hidden md:flex text-canada-red border-canada-red hover:bg-canada-red/10"
          >
            <CreditCard className="mr-2 h-4 w-4" />
            Upgrade
          </Button>
        )}
        
        {isLoggedIn && (
          <Button variant="ghost" size="icon" asChild className="rounded-full text-gray-600 hover:text-canada-red transition-colors">
            <Link to="/app">
              <Camera className="h-5 w-5" />
            </Link>
          </Button>
        )}
        
        {isLoggedIn ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full text-gray-600 hover:text-canada-red transition-colors overflow-hidden">
                <div className="h-8 w-8 rounded-full bg-canada-red text-white flex items-center justify-center">
                  {user?.email ? user.email.charAt(0).toUpperCase() : 'U'}
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>
                <div className="flex flex-col">
                  <span>{user?.name || 'User'}</span>
                  <span className="text-xs text-gray-500">{user?.email}</span>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 mr-2">
                  {userTier === 'premium' ? 'Premium' : 'Free'}
                </span>
                {userTier === 'free' ? `${searchesRemaining} searches left` : 'Unlimited searches'}
              </DropdownMenuItem>
              {userTier === 'free' && (
                <DropdownMenuItem onClick={() => navigate('/pricing')}>
                  <CreditCard className="mr-2 h-4 w-4" />
                  <span>Upgrade to Premium</span>
                </DropdownMenuItem>
              )}
              <DropdownMenuItem>
                My saved products
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut}>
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
            onClick={() => navigate('/sign-in')}
          >
            Log In
          </Button>
        )}
      </div>
    </header>
  );
};

export default Header;
