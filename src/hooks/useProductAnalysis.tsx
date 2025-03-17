
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { analyzeProduct, AnalysisResult, Alternative } from '@/services/openai';
import { toast } from "@/components/ui/use-toast";
import { setupSubscription } from '@/services/userSubscription';
import { decrementSearches } from '@/services/userSubscription';
import { storeSearchHistory } from '@/services/searchHistory';

export function useProductAnalysis() {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);
  const [searchId, setSearchId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isLoggedIn, user, refreshSubscriptionData } = useAuth();

  const handleImageCapture = async (imageDataUrl: string) => {
    console.log("useProductAnalysis: Image capture handler called - timestamp:", new Date().toISOString());
    
    // Check if user is logged in
    if (!isLoggedIn) {
      console.log("useProductAnalysis: User not logged in, redirecting to sign-in");
      navigate('/sign-in');
      return;
    }
    
    if (!user) {
      toast({
        title: "User data not available",
        description: "Please try again in a moment.",
        variant: "destructive",
      });
      return;
    }
    
    // Setup subscription if needed
    await setupSubscription(user.id);
    
    // Check remaining searches for free tier users
    if (user.tier === 'free' && user.searchesRemaining <= 0) {
      console.log("useProductAnalysis: Search limit reached");
      toast({
        title: "Search limit reached",
        description: "You've used all your free searches. Upgrade to premium for unlimited searches.",
        variant: "destructive",
      });
      navigate('/pricing');
      return;
    }
    
    console.log("useProductAnalysis: Setting captured image");
    setCapturedImage(imageDataUrl);
    setIsAnalyzing(true);
    
    try {
      console.log("useProductAnalysis: Starting product analysis");
      const analysis = await analyzeProduct(imageDataUrl, user.tier);
      console.log("useProductAnalysis: Analysis complete, setting results");
      setResult(analysis.result);
      setAlternatives(analysis.alternatives);
      
      // Store search history in database
      if (isLoggedIn && user) {
        const newSearchId = await storeSearchHistory(user.id, analysis.result, imageDataUrl, analysis.alternatives);
        if (newSearchId) {
          setSearchId(newSearchId);
        }
        await decrementSearches(user);
        await refreshSubscriptionData();
      }
    } catch (error) {
      console.error('useProductAnalysis: Error analyzing product:', error);
      toast({
        title: "Analysis Error",
        description: "There was a problem analyzing your product. Please try again.",
        variant: "destructive",
      });
    } finally {
      console.log("useProductAnalysis: Analysis process completed");
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    console.log("useProductAnalysis: Reset handler called");
    setCapturedImage(null);
    setResult(null);
    setAlternatives([]);
    setSearchId(null);
  };

  const handleUpgrade = () => {
    console.log("useProductAnalysis: Upgrade handler called");
    navigate('/pricing');
  };

  const handleViewHistory = () => {
    console.log("useProductAnalysis: View history handler called");
    navigate('/history');
  };

  return {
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
  };
}
