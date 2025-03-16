
import React from 'react';

const AppVersion: React.FC = () => {
  // Incrementing the minor version number from 1.2.0 to 1.3.0
  const version = '1.3.0';
  const buildDate = '2025-03-17';
  
  return (
    <div className="fixed bottom-2 right-2 text-xs text-gray-400 bg-gray-100/80 px-2 py-1 rounded-md backdrop-blur-sm">
      v{version} ({buildDate})
    </div>
  );
};

export default AppVersion;
