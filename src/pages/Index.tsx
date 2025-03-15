
import React from 'react';
import Header from '@/components/Header';
import ProductAnalyzer from '@/components/ProductAnalyzer';
import { Maple } from 'lucide-react';

const Index = () => {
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
        
        <div className="w-full max-w-md mx-auto mt-8 text-center">
          <p className="text-xs text-gray-500">
            This app uses AI to analyze product images and identify Canadian-made products.
            Results are for demonstration purposes only and may not be 100% accurate.
          </p>
        </div>
      </main>
      
      <footer className="py-4 px-6 text-center text-sm text-gray-500">
        <p>Made with 🍁 in Canada</p>
      </footer>
    </div>
  );
};

export default Index;
