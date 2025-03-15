
import React, { useState } from 'react';
import CameraComponent from './Camera';
import Result from './Result';
import Alternatives from './Alternatives';
import { analyzeProduct, AnalysisResult, Alternative } from '@/services/openai';
import { toast } from "@/components/ui/use-toast";

const ProductAnalyzer: React.FC = () => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);

  const handleImageCapture = async (imageDataUrl: string) => {
    setCapturedImage(imageDataUrl);
    setIsAnalyzing(true);
    
    try {
      const analysis = await analyzeProduct(imageDataUrl);
      setResult(analysis.result);
      setAlternatives(analysis.alternatives);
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

  return (
    <div className="w-full max-w-md mx-auto space-y-6">
      {!capturedImage ? (
        <CameraComponent onImageCapture={handleImageCapture} />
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
