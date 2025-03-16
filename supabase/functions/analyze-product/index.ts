
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageDataUrl } = await req.json();
    
    if (!imageDataUrl) {
      throw new Error('No image data provided');
    }

    console.log("Analyzing product from image data...");
    
    // Extract image content from data URL
    const base64Data = imageDataUrl.split(',')[1];
    
    // Call OpenAI API to analyze the image
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are a product analyzer that specializes in identifying Canadian products. 
            Analyze the image and determine if this product is made in Canada by a Canadian company.
            You need to provide detailed information in JSON format.`
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Analyze this product and tell me if it is Canadian-made.' },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Data}`
                }
              }
            ]
          }
        ],
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log("OpenAI response received");
    
    const analysisContent = JSON.parse(data.choices[0].message.content);
    
    // Generate a response with proper structure expected by the frontend
    const result = {
      result: {
        isCanadian: analysisContent.isCanadian || false,
        product: analysisContent.product || 'Unknown Product',
        company: analysisContent.company || 'Unknown Company',
        confidence: analysisContent.confidence || 70,
        details: {
          origin: analysisContent.origin || (analysisContent.isCanadian ? 'Canada' : 'Unknown'),
          company: analysisContent.companyDetails || '',
          notes: analysisContent.notes || ''
        }
      },
      alternatives: analysisContent.alternatives || []
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to analyze product', 
        details: error.message 
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
