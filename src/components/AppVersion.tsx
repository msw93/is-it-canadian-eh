
import React from 'react';

const AppVersion: React.FC = () => {
  // In a real app, this would be from an environment variable or build process
  const version = '1.0.0';
  const buildDate = '2025-03-17';
  
  return (
    <div className="fixed bottom-2 right-2 text-xs text-gray-400 bg-gray-100/80 px-2 py-1 rounded-md backdrop-blur-sm">
      v{version} ({buildDate})
    </div>
  );
};

export default AppVersion;
