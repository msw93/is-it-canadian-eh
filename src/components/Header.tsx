
import React from 'react';
import { CircleUser, Camera, Menu } from 'lucide-react';
import { Button } from "@/components/ui/button";

const Header: React.FC = () => {
  return (
    <header className="relative z-10 w-full py-4 px-4 flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-gray-100">
      <div className="flex items-center space-x-2">
        <span className="text-canada-red font-semibold text-lg tracking-tight">Is It Canadian, Eh?</span>
      </div>
      
      <div className="flex items-center space-x-3">
        <Button variant="ghost" size="icon" className="rounded-full text-gray-600 hover:text-canada-red transition-colors">
          <Camera className="h-5 w-5" />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full text-gray-600 hover:text-canada-red transition-colors">
          <CircleUser className="h-5 w-5" />
        </Button>
      </div>
    </header>
  );
};

export default Header;
