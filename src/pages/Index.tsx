
import React from 'react';
import Header from '@/components/Header';
import ProductAnalyzer from '@/components/ProductAnalyzer';
import GptDebug from '@/components/GptDebug';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const Index = () => {
  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuth();
  
  // In a real app, this would be fetched from a database
  const userTier = isLoggedIn ? 'free' : null;
  
  return (
    <div className="min-h-screen flex flex-col bg-canada-light relative overflow-hidden">
      <div className="absolute inset-0 maple-leaf-pattern opacity-10 pointer-events-none"></div>
      
      <Header />
      
      <main className="flex-1 flex flex-col items-center py-8 px-4 relative z-10">
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center mb-2">
            <span className="chip text-xs font-medium px-3 py-1 rounded-full bg-canada-red/10 text-canada-red">
              Product Analyzer
            </span>
          </div>
          <h1 className="text-3xl font-semibold mb-2">Is It Canadian, Eh?</h1>
          <p className="text-gray-600 max-w-sm mx-auto">
            Take a photo of a product to check if it's made in Canada by a Canadian company.
          </p>
        </div>
        
        <ProductAnalyzer />
        
        {!isLoggedIn || (isLoggedIn && userTier === 'free') ? (
          <div className="w-full max-w-md mx-auto mt-10 border border-canada-red/20 rounded-lg p-5 bg-white/70 backdrop-blur-sm shadow-sm">
            <div className="text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-2">Unlock Unlimited Product Checks</h3>
              <p className="text-sm text-gray-600 mb-4">
                Upgrade to our Premium plan for unlimited searches and more Canadian product insights.
              </p>
              <Button 
                onClick={() => navigate('/pricing')} 
                className="bg-canada-red hover:bg-canada-red/90"
              >
                View Pricing
              </Button>
            </div>
          </div>
        ) : null}
        
        <div className="w-full max-w-md mx-auto mt-8">
          <div className="flex justify-between items-center">
            <p className="text-xs text-gray-500">
              This app uses AI to analyze product images and identify Canadian-made products.
              Results are for demonstration purposes only and may not be 100% accurate.
            </p>
            <div className="flex gap-2">
              <GptDebug />
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate('/camera-debug')}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Camera Debug
              </Button>
            </div>
          </div>
        </div>
      </main>
      
      <footer className="py-4 px-6 text-center text-sm text-gray-500">
        <p>Made with 🍁 in Canada</p>
      </footer>
    </div>
  );
};

export default Index;
