
import React from 'react';
import { Button } from "@/components/ui/button";
import { User } from '@/types/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';

interface DevToolsProps {
  isLoggedIn: boolean;
  user: User | null;
  onPremiumUpgrade: () => Promise<void>;
}

const DevTools: React.FC<DevToolsProps> = ({ isLoggedIn, user, onPremiumUpgrade }) => {
  const { isAuthInitialized } = useAuth();
  
  if (!import.meta.env.DEV || !isLoggedIn) {
    return null;
  }

  return (
    <div className="mt-8 p-4 border border-dashed border-gray-300 rounded-md bg-gray-50 max-w-md">
      <h3 className="text-sm font-medium text-gray-700 mb-2">Developer Testing Tools</h3>
      <div className="flex gap-2 justify-center">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={onPremiumUpgrade}
          className="text-xs"
        >
          Test Premium Upgrade
        </Button>
      </div>
      <p className="text-xs text-gray-500 mt-2">
        Current tier: <span className="font-medium">{user?.tier}</span>
      </p>

      {/* Auth Debug Panel */}
      <Card className="w-full mt-4 bg-gray-50 border-dashed border">
        <CardHeader className="py-2">
          <CardTitle className="text-sm flex justify-between items-center">
            Auth Debug Panel
            <Badge 
              variant={isAuthInitialized ? "default" : "outline"}
              className={isAuthInitialized ? "bg-green-600" : "bg-yellow-600"}
            >
              {isAuthInitialized ? "Initialized" : "Initializing..."}
            </Badge>
          </CardTitle>
          <CardDescription className="text-xs">Current authentication state</CardDescription>
        </CardHeader>
        <CardContent className="py-2 space-y-2 text-xs">
          <div className="grid grid-cols-2 gap-1">
            <span className="font-semibold">State initialized:</span> 
            <span>{isAuthInitialized ? "Yes" : "No"}</span>
            
            <span className="font-semibold">Is logged in:</span> 
            <span>{isLoggedIn ? "Yes" : "No"}</span>
            
            {user && (
              <>
                <span className="font-semibold">User ID:</span> 
                <span className="truncate">{user.id}</span>
                
                <span className="font-semibold">Email:</span> 
                <span>{user.email}</span>
                
                <span className="font-semibold">Name:</span> 
                <span>{user.name}</span>
                
                <span className="font-semibold">Subscription:</span> 
                <span>{user.tier} ({user.searchesRemaining} searches left)</span>
              </>
            )}
          </div>
          
          <pre className="bg-gray-100 p-2 rounded text-xs mt-2 overflow-auto max-h-24">
            {JSON.stringify({ isAuthInitialized, isLoggedIn, user }, null, 2)}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
};

export default DevTools;
