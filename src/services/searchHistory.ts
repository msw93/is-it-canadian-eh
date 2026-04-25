
import { supabase } from '@/integrations/supabase/client';
import { AnalysisResult, Alternative } from '@/services/openai';
import { logger } from '@/lib/logger';

export const storeSearchHistory = async (
  userId: string,
  result: AnalysisResult,
  imageDataUrl: string,
  alternativeProducts: Alternative[]
): Promise<string | null> => {
  try {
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
        notes: result.details?.notes || '',
      })
      .select()
      .single();

    if (searchError) throw searchError;

    const searchId = searchData.id;
    const fileName = `${userId}/${searchId}/${Date.now()}.jpg`;

    const { error: uploadError } = await supabase.storage
      .from('product_images')
      .upload(fileName, base64ToBlob(imageDataUrl), { contentType: 'image/jpeg' });

    if (uploadError) throw uploadError;

    const { data: urlData } = supabase.storage.from('product_images').getPublicUrl(fileName);

    await supabase.from('product_images').insert({
      search_id: searchId,
      image_url: urlData.publicUrl,
    });

    if (alternativeProducts && alternativeProducts.length > 0) {
      const alternativesData = alternativeProducts.map((alt) => ({
        search_id: searchId,
        name: alt.name,
        description: alt.description || '',
        location: alt.location || 'Canada',
        website: alt.website || '',
        recommended: alt.recommended || false,
        price: alt.price || null,
      }));

      await supabase.from('alternative_products').insert(alternativesData);
    }

    return searchId;
  } catch (error) {
    logger.error('storeSearchHistory failed:', error);
    return null;
  }
};

const base64ToBlob = (dataUrl: string): Blob => {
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
