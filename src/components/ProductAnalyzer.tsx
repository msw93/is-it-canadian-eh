
import React, { useState } from 'react';
import CameraComponent from './Camera';
import Result from './Result';
import Alternatives from './Alternatives';
import { analyzeProduct, AnalysisResult, Alternative } from '@/services/openai';
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

const ProductAnalyzer: React.FC = () => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);
  const navigate = useNavigate();
  const { isLoggedIn, user } = useAuth();

  // In a real app, this would be fetched from a database
  const userTier = isLoggedIn ? user?.tier || 'free' : null;
  const searchesRemaining = user?.searchesRemaining || 5;
  
  const handleImageCapture = async (imageDataUrl: string) => {
    // Check if user is logged in
    if (!isLoggedIn) {
      navigate('/sign-in');
      return;
    }
    
    // In a real app, you would check the user's subscription and remaining searches
    if (userTier === 'free' && searchesRemaining <= 0) {
      toast({
        title: "Search limit reached",
        description: "You've used all your free searches. Upgrade to premium for unlimited searches.",
        variant: "destructive",
      });
      return;
    }
    
    setCapturedImage(imageDataUrl);
    setIsAnalyzing(true);
    
    try {
      console.log("Sending image for analysis...");
      const analysis = await analyzeProduct(imageDataUrl);
      console.log("Analysis complete:", analysis);
      setResult(analysis.result);
      setAlternatives(analysis.alternatives);
      
      // In a real app, you would update the user's remaining searches in the database
    } catch (error) {
      console.error('Error analyzing product:', error);
      toast({
        title: "Analysis Error",
        description: "There was a problem analyzing your product. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setCapturedImage(null);
    setResult(null);
    setAlternatives([]);
  };

  const handleUpgrade = () => {
    navigate('/pricing');
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {!capturedImage ? (
        <>
          <CameraComponent onImageCapture={handleImageCapture} />
          
          {isLoggedIn && userTier === 'free' && (
            <div className="text-center text-sm text-gray-500 mt-4">
              <p>You have {searchesRemaining} searches remaining on your free plan.</p>
              <Button 
                variant="link" 
                onClick={handleUpgrade} 
                className="text-canada-red p-0 h-auto"
              >
                Upgrade to Premium
              </Button>
            </div>
          )}
        </>
      ) : (
        <>
          <Result 
            result={result} 
            isLoading={isAnalyzing} 
            onReset={handleReset} 
          />
          
          {/* Only show alternatives if product is not Canadian */}
          {result && !result.isCanadian && (
            <Alternatives 
              alternatives={alternatives} 
              isLoading={isAnalyzing} 
            />
          )}
        </>
      )}
    </div>
  );
};

export default ProductAnalyzer;
