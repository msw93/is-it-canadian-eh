
import { supabase } from '@/integrations/supabase/client';
import { AnalysisResult, Alternative } from '@/services/openai';

// Store search history in the database
export const storeSearchHistory = async (
  userId: string, 
  result: AnalysisResult, 
  imageDataUrl: string,
  alternativeProducts: Alternative[]
): Promise<string | null> => {
  try {
    console.log("SearchHistory: Storing search result for user:", userId);
    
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
      console.error("SearchHistory: Error storing search result:", searchError);
      throw searchError;
    }
    
    const searchId = searchData.id;
    console.log("SearchHistory: Search saved with ID:", searchId);
    
    // 2. Upload the image to storage
    const fileName = `${userId}/${searchId}/${Date.now()}.jpg`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('product_images')
      .upload(fileName, base64ToBlob(imageDataUrl), {
        contentType: 'image/jpeg'
      });
    
    if (uploadError) {
      console.error("SearchHistory: Error uploading image:", uploadError);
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
    
    console.log('SearchHistory: Search history completely stored');
    return searchId;
  } catch (error) {
    console.error('SearchHistory: Error storing search history:', error);
    return null;
  }
};

// Helper function to convert base64 to Blob
export const base64ToBlob = (dataUrl: string): Blob => {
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
