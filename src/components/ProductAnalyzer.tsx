
import React, { useState } from 'react';
import CameraComponent from './Camera';
import Result from './Result';
import Alternatives from './Alternatives';
import { analyzeProduct, AnalysisResult, Alternative } from '@/services/openai';
import { toast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from "@/components/ui/badge";
import { CrownIcon, History } from 'lucide-react';

const ProductAnalyzer: React.FC = () => {
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [alternatives, setAlternatives] = useState<Alternative[]>([]);
  const [searchId, setSearchId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isLoggedIn, user, refreshSubscriptionData } = useAuth();

  // Check if a subscription exists, if not, setup the default subscription
  const setupSubscription = async (userId: string) => {
    const { data, error } = await supabase
      .from('user_subscriptions')
      .select('*')
      .eq('user_id', userId);
      
    if (error) {
      console.error('Error checking subscription:', error);
      return;
    }
    
    if (!data || data.length === 0) {
      // Create a default subscription for the user
      await supabase.from('user_subscriptions').insert({
        user_id: userId,
        tier: 'free',
        searches_remaining: 10
      });
    }
  };
  
  // Decrement the user's remaining searches
  const decrementSearches = async (userId: string) => {
    if (!userId) return;
    
    const { error } = await supabase
      .from('user_subscriptions')
      .update({ 
        searches_remaining: Math.max(0, (user?.searchesRemaining || 1) - 1) 
      })
      .eq('user_id', userId);
      
    if (error) {
      console.error('Error updating search count:', error);
    }
    
    // Refresh user data
    await refreshSubscriptionData();
  };
  
  // Store search history in the database
  const storeSearchHistory = async (
    userId: string, 
    result: AnalysisResult, 
    imageDataUrl: string,
    alternativeProducts: Alternative[]
  ) => {
    try {
      // 1. Store the main search result
      const { data: searchData, error: searchError } = await supabase
        .from('product_searches')
        .insert({
          user_id: userId,
          product_name: result.product || 'Unknown Product',
          company_name: result.company || 'Unknown Company',
          is_canadian: result.isCanadian,
          confidence: result.confidence,
          origin: result.details?.origin || 'Unknown',
          company_details: result.details?.company || '',
          notes: result.details?.notes || ''
        })
        .select()
        .single();
      
      if (searchError) {
        throw searchError;
      }
      
      const searchId = searchData.id;
      setSearchId(searchId);
      
      // 2. Upload the image to storage
      const fileName = `${userId}/${searchId}/${Date.now()}.jpg`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('product_images')
        .upload(fileName, base64ToBlob(imageDataUrl), {
          contentType: 'image/jpeg'
        });
      
      if (uploadError) {
        throw uploadError;
      }
      
      // 3. Get the public URL for the uploaded image
      const { data: urlData } = supabase.storage
        .from('product_images')
        .getPublicUrl(fileName);
      
      // 4. Store image reference in database
      await supabase.from('product_images').insert({
        search_id: searchId,
        image_url: urlData.publicUrl
      });
      
      // 5. Store alternative products if available
      if (alternativeProducts && alternativeProducts.length > 0) {
        const alternativesData = alternativeProducts.map(alt => ({
          search_id: searchId,
          name: alt.name,
          description: alt.description || '',
          location: alt.location || 'Canada',
          website: alt.website || '',
          recommended: alt.recommended || false,
          price: alt.price || null
        }));
        
        await supabase.from('alternative_products').insert(alternativesData);
      }
      
      console.log('Search history stored successfully');
    } catch (error) {
      console.error('Error storing search history:', error);
    }
  };
  
  // Helper function to convert base64 to Blob
  const base64ToBlob = (dataUrl: string) => {
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)![1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    
    return new Blob([u8arr], { type: mime });
  };
  
  const handleImageCapture = async (imageDataUrl: string) => {
    console.log("Image capture handler called - timestamp:", new Date().toISOString());
    
    // Check if user is logged in
    if (!isLoggedIn) {
      console.log("User not logged in, redirecting to sign-in - timestamp:", new Date().toISOString());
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
      console.log("Search limit reached - timestamp:", new Date().toISOString());
      toast({
        title: "Search limit reached",
        description: "You've used all your free searches. Upgrade to premium for unlimited searches.",
        variant: "destructive",
      });
      navigate('/pricing');
      return;
    }
    
    console.log("Setting captured image - timestamp:", new Date().toISOString());
    setCapturedImage(imageDataUrl);
    setIsAnalyzing(true);
    
    try {
      console.log("Starting product analysis - timestamp:", new Date().toISOString());
      const analysis = await analyzeProduct(imageDataUrl, user.tier);
      console.log("Analysis complete, setting results - timestamp:", new Date().toISOString());
      setResult(analysis.result);
      setAlternatives(analysis.alternatives);
      
      // Store search history in database
      if (isLoggedIn && user) {
        await storeSearchHistory(user.id, analysis.result, imageDataUrl, analysis.alternatives);
        await decrementSearches(user.id);
      }
    } catch (error) {
      console.error('Error analyzing product:', error, "- timestamp:", new Date().toISOString());
      toast({
        title: "Analysis Error",
        description: "There was a problem analyzing your product. Please try again.",
        variant: "destructive",
      });
    } finally {
      console.log("Analysis process completed - timestamp:", new Date().toISOString());
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    console.log("Reset handler called - timestamp:", new Date().toISOString());
    setCapturedImage(null);
    setResult(null);
    setAlternatives([]);
    setSearchId(null);
  };

  const handleUpgrade = () => {
    console.log("Upgrade handler called - timestamp:", new Date().toISOString());
    navigate('/pricing');
  };

  const handleViewHistory = () => {
    navigate('/history');
  };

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
