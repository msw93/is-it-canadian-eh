
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from '@/hooks/useAuth';
import { Badge } from '@/components/ui/badge';

const AuthDebug: React.FC = () => {
  const { isLoggedIn, user, isAuthInitialized } = useAuth();

  return (
    <Card className="w-full max-w-xl mx-auto my-4 bg-gray-50 border-dashed border">
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          Auth Debug Panel
          <Badge 
            variant={isAuthInitialized ? "default" : "outline"}
            className={isAuthInitialized ? "bg-green-600" : "bg-yellow-600"}
          >
            {isAuthInitialized ? "Initialized" : "Initializing..."}
          </Badge>
        </CardTitle>
        <CardDescription>Current authentication state</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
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
        
        <pre className="bg-gray-100 p-2 rounded text-xs mt-4 overflow-auto max-h-28">
          {JSON.stringify({ isAuthInitialized, isLoggedIn, user }, null, 2)}
        </pre>
      </CardContent>
    </Card>
  );
};

export default AuthDebug;
