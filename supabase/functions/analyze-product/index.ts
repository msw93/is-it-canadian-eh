
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Store the latest debug info for the gpt-debug function to access
let latestDebugInfo = null;

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { imageDataUrl, tier = 'free' } = await req.json();
    const isPremium = tier === 'premium';
    
    if (!imageDataUrl) {
      throw new Error('No image data provided');
    }

    console.log("Analyzing product from image...");
    console.log("User tier:", tier);
    console.log("Request timestamp:", new Date().toISOString());
    
    // Extract image content from data URL
    const base64Data = imageDataUrl.split(',')[1];
    
    // Prepare the request body for OpenAI with tier-specific instructions
    const openAiRequestBody = {
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are a product analyzer that specializes in identifying Canadian products. 
          Analyze the image and determine if this product is made in Canada by a Canadian company.
          ${isPremium ? 'The user has a premium account, so provide very detailed information with pricing estimates for alternatives.' : 'The user has a free account, so provide basic information.'}
          You need to provide detailed information in JSON format with the following structure:
          {
            "isCanadian": boolean,
            "product": "Product Name",
            "company": "Company Name",
            "confidence": number (0-100),
            "origin": "Country or Region of Manufacturing",
            "companyDetails": "Brief details about the company",
            "notes": "Additional information or observations",
            "alternatives": [
              {
                "name": "Alternative Canadian Product Name",
                "description": "Brief description",
                "location": "Location in Canada",
                "website": "Website URL (if available)",
                "recommended": boolean,
                ${isPremium ? '"price": number (estimated price in CAD),' : ''}
                ${isPremium ? '"sustainabilityRating": number (1-5),' : ''}
                ${isPremium ? '"canadianOwnership": "Percentage of Canadian ownership"' : ''}
              }
            ]
          }
          ${isPremium ? 'For premium users, provide at least 3-5 alternative products with price estimates and detailed descriptions.' : 'For free users, provide 1-2 basic alternative options.'}`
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
    };
    
    console.log("===== FULL REQUEST TO OPENAI =====");
    // Log the full request structure but truncate the base64 data for readability
    const logRequestBody = JSON.parse(JSON.stringify(openAiRequestBody));
    if (logRequestBody.messages[1].content[1].image_url.url.length > 100) {
      logRequestBody.messages[1].content[1].image_url.url = 
        logRequestBody.messages[1].content[1].image_url.url.substring(0, 50) + '...[TRUNCATED]...';
    }
    console.log(JSON.stringify(logRequestBody, null, 2));
    console.log("==================================");
    
    // Call OpenAI API to analyze the image
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(openAiRequestBody)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OpenAI API error:', errorText);
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    console.log("===== FULL RESPONSE FROM OPENAI =====");
    console.log(JSON.stringify(data, null, 2));
    console.log("=====================================");
    
    let analysisContent;
    try {
      // Try to parse the content as JSON
      analysisContent = JSON.parse(data.choices[0].message.content);
      console.log("Parsed analysis content:", JSON.stringify(analysisContent, null, 2));
    } catch (e) {
      // If parsing fails, use a default structure and add the text response
      console.error('Failed to parse OpenAI response as JSON:', e);
      console.log("Raw content that failed to parse:", data.choices[0].message.content);
      analysisContent = {
        isCanadian: false,
        product: 'Unknown Product',
        company: 'Unknown Company',
        confidence: 50,
        origin: 'Unknown',
        companyDetails: '',
        notes: data.choices[0].message.content,
        alternatives: []
      };
    }
    
    // Ensure we have a valid structure with all expected fields
    const validatedContent = {
      isCanadian: typeof analysisContent.isCanadian === 'boolean' ? analysisContent.isCanadian : false,
      product: analysisContent.product || 'Unknown Product',
      company: analysisContent.company || 'Unknown Company',
      confidence: typeof analysisContent.confidence === 'number' && analysisContent.confidence >= 0 && analysisContent.confidence <= 100 
        ? analysisContent.confidence 
        : 50,
      origin: analysisContent.origin || 'Unknown',
      companyDetails: analysisContent.companyDetails || analysisContent.company_details || '',
      notes: analysisContent.notes || '',
      alternatives: Array.isArray(analysisContent.alternatives) ? analysisContent.alternatives : []
    };
    
    // Generate a response with proper structure expected by the frontend
    const result = {
      result: {
        isCanadian: validatedContent.isCanadian,
        product: validatedContent.product,
        company: validatedContent.company,
        confidence: validatedContent.confidence,
        details: {
          origin: validatedContent.origin,
          company: validatedContent.companyDetails,
          notes: validatedContent.notes
        }
      },
      alternatives: validatedContent.alternatives.map(alt => ({
        name: alt.name || 'Unknown Alternative',
        description: alt.description || '',
        location: alt.location || 'Canada',
        website: alt.website || '',
        recommended: typeof alt.recommended === 'boolean' ? alt.recommended : false,
        price: alt.price || null,
        sustainabilityRating: alt.sustainabilityRating || null,
        canadianOwnership: alt.canadianOwnership || null
      }))
    };

    console.log("===== FINAL RESPONSE TO FRONTEND =====");
    console.log(JSON.stringify(result, null, 2));
    console.log("======================================");

    // Store the debug info for the gpt-debug function
    latestDebugInfo = {
      request: logRequestBody,
      response: data,
      parsedContent: validatedContent,
      finalResult: result,
      timestamp: new Date().toISOString()
    };

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error:', error);
    
    // Return a proper fallback result even when there's an error
    return new Response(
      JSON.stringify({ 
        result: {
          isCanadian: false,
          product: 'Unknown Product',
          company: 'Unknown',
          confidence: 0,
          details: {
            origin: 'Unknown',
            company: '',
            notes: `Analysis failed: ${error.message}. Please try again with a clearer image.`
          }
        },
        alternatives: []
      }),
      { 
        status: 200, // Using 200 to avoid frontend errors
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
