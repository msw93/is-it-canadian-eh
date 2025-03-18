
import React from 'react';
import { Button } from "@/components/ui/button";
import { User } from '@/types/auth';

interface DevToolsProps {
  isLoggedIn: boolean;
  user: User | null;
  onPremiumUpgrade: () => Promise<void>;
}

const DevTools: React.FC<DevToolsProps> = ({ isLoggedIn, user, onPremiumUpgrade }) => {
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
    </div>
  );
};

export default DevTools;
