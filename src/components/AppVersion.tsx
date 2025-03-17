
import React from 'react';

const AppVersion: React.FC = () => {
  // Incrementing the patch version number from 2.4.0 to 2.4.1 to reflect debugging changes
  const version = '2.4.1';
  const buildDate = '2025-03-17';
  
  return (
    <div className="fixed bottom-2 right-2 text-xs text-gray-400 bg-gray-100/80 px-2 py-1 rounded-md backdrop-blur-sm">
      v{version} ({buildDate})
    </div>
  );
};

export default AppVersion;
