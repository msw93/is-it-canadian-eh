import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/lib/logger';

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

// Tier is no longer passed from the client — the edge function reads it from
// the authenticated user's subscription row. Sending it here would be ignored.
export const analyzeProduct = async (
  imageDataUrl: string
): Promise<{ result: AnalysisResult; alternatives: Alternative[] }> => {
  try {
    const { data, error } = await supabase.functions.invoke('analyze-product', {
      body: { imageDataUrl },
    });

    if (error) throw new Error(error.message);
    return data;
  } catch (error) {
    logger.error('analyzeProduct failed:', error);
    return {
      result: {
        isCanadian: false,
        product: 'Unknown Product',
        company: 'Unknown',
        confidence: 0,
        details: { notes: 'Analysis failed. Please try again with a clearer image.' },
      },
      alternatives: [],
    };
  }
};
