
import React from 'react';
import CameraComponent from './Camera';
import Result from './Result';
import Alternatives from './Alternatives';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CrownIcon, History } from 'lucide-react';
import { useProductAnalysis } from '@/hooks/useProductAnalysis';

const ProductAnalyzer: React.FC = () => {
  const {
    capturedImage,
    isAnalyzing,
    result,
    alternatives,
    searchId,
    user,
    isLoggedIn,
    handleImageCapture,
    handleReset,
    handleUpgrade,
    handleViewHistory
  } = useProductAnalysis();

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {!capturedImage ? (
        <>
          <CameraComponent onImageCapture={handleImageCapture} />
          
          {isLoggedIn && user && (
            <div className="flex flex-col space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  {user.tier === 'premium' ? (
                    <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200 flex items-center gap-1">
                      <CrownIcon className="h-3 w-3" />
                      Premium
                    </Badge>
                  ) : (
                    <div className="text-sm text-gray-500">
                      {user.searchesRemaining} searches remaining
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleViewHistory}
                    className="flex items-center gap-1"
                  >
                    <History className="h-4 w-4" />
                    History
                  </Button>
                  
                  {user.tier === 'free' && (
                    <Button 
                      variant="default" 
                      size="sm"
                      onClick={handleUpgrade} 
                      className="bg-canada-red hover:bg-canada-red/90"
                    >
                      Upgrade
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <Result 
            result={result} 
            isLoading={isAnalyzing} 
            onReset={handleReset}
            searchId={searchId}
            userTier={user?.tier || 'free'}
          />
          
          {/* Only show alternatives if product is not Canadian or if Premium tier */}
          {result && (!result.isCanadian || user?.tier === 'premium') && (
            <Alternatives 
              alternatives={alternatives} 
              isLoading={isAnalyzing}
              isPremium={user?.tier === 'premium'}
            />
          )}
        </>
      )}
    </div>
  );
};

export default ProductAnalyzer;
