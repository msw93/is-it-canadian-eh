
import React from 'react';

const AppVersion: React.FC = () => {
  console.log("AppVersion: Component rendering");
  // Updating version to 2.6.0 to add Stripe integration and admin tier management
  const version = '2.6.0';
  const buildDate = '2025-03-19';
  
  return (
    <div className="fixed bottom-2 right-2 text-xs text-gray-400 bg-gray-100/80 px-2 py-1 rounded-md backdrop-blur-sm">
      v{version} ({buildDate})
    </div>
  );
};

export default AppVersion;
