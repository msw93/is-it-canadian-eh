
// Real implementation using Supabase Edge Function and OpenAI API

export interface Alternative {
  name: string;
  description: string;
  location?: string;
  website?: string;
  recommended?: boolean;
  price?: number;
}

export interface AnalysisDetails {
  origin?: string;
  company?: string;
  notes?: string;
}

export interface AnalysisResult {
  isCanadian: boolean;
  product?: string;
  company?: string;
  confidence?: number;
  details?: AnalysisDetails;
}

export type SubscriptionTier = 'free' | 'premium';

import { supabase } from '@/integrations/supabase/client';

export const analyzeProduct = async (
  imageDataUrl: string, 
  tier: SubscriptionTier = 'free'
): Promise<{
  result: AnalysisResult;
  alternatives: Alternative[];
}> => {
  try {
    console.log("Sending image to Edge Function for analysis...", new Date().toISOString());
    
    // Call the Supabase Edge Function to analyze the product
    const { data, error } = await supabase.functions.invoke('analyze-product', {
      body: { imageDataUrl, tier }
    });
    
    if (error) {
      console.error('Edge function error:', error, new Date().toISOString());
      throw new Error(`Failed to analyze product: ${error.message}`);
    }
    
    console.log("Analysis complete:", new Date().toISOString());
    console.log("Response data structure:", Object.keys(data));
    
    return data;
  } catch (error) {
    console.error('Error in analyzeProduct:', error, new Date().toISOString());
    
    // Fallback to a basic response if the analysis fails
    return {
      result: {
        isCanadian: false,
        product: 'Unknown Product',
        company: 'Unknown',
        confidence: 0,
        details: {
          notes: 'Analysis failed. Please try again with a clearer image.'
        }
      },
      alternatives: []
    };
  }
};
