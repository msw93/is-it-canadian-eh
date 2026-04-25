import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { analyzeProduct, AnalysisResult, Alternative } from '@/services/openai';
import { toast } from '@/components/ui/use-toast';
import { setupSubscription } from '@/services/userSubscription';
import { storeSearchHistory } from '@/services/searchHistory';
import { logger } from '@/lib/logger';

export function useProductAnalysis() {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);
  const [searchId, setSearchId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isLoggedIn, user, refreshSubscriptionData } = useAuth();

  const handleImageCapture = async (imageDataUrl: string) => {
    if (!isLoggedIn) {
      navigate('/sign-in');
      return;
    }

    if (!user) {
      toast({
        title: 'User data not available',
        description: 'Please try again in a moment.',
        variant: 'destructive',
      });
      return;
    }

    await setupSubscription(user.id);

    // Pre-flight UX gate. The edge function also enforces this server-side
    // (returning 402), so the check here is purely to avoid a wasted round trip.
    if (user.tier === 'free' && user.searchesRemaining <= 0) {
      toast({
        title: 'Search limit reached',
        description: "You've used all your free searches. Upgrade to premium for unlimited searches.",
        variant: 'destructive',
      });
      navigate('/pricing');
      return;
    }

    setCapturedImage(imageDataUrl);
    setIsAnalyzing(true);

    try {
      const analysis = await analyzeProduct(imageDataUrl);
      setResult(analysis.result);
      setAlternatives(analysis.alternatives);

      const newSearchId = await storeSearchHistory(
        user.id,
        analysis.result,
        imageDataUrl,
        analysis.alternatives
      );
      if (newSearchId) setSearchId(newSearchId);

      // The edge function already decremented searches_remaining server-side;
      // refreshing pulls the new value into local state.
      await refreshSubscriptionData();
    } catch (error) {
      logger.error('useProductAnalysis: analysis failed:', error);
      toast({
        title: 'Analysis Error',
        description: 'There was a problem analyzing your product. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setCapturedImage(null);
    setResult(null);
    setAlternatives([]);
    setSearchId(null);
  };

  const handleUpgrade = () => navigate('/pricing');
  const handleViewHistory = () => navigate('/history');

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
    handleViewHistory,
  };
}
