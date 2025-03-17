
import React from 'react';

const AppVersion: React.FC = () => {
  // Updating the version number to 2.4.4 to reflect dev mode removal and login fix
  const version = '2.4.4';
  const buildDate = '2025-03-17';
  
  return (
    <div className="fixed bottom-2 right-2 text-xs text-gray-400 bg-gray-100/80 px-2 py-1 rounded-md backdrop-blur-sm">
      v{version} ({buildDate})
    </div>
  );
};

export default AppVersion;
