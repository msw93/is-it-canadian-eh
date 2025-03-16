
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Variable to store the most recent debug info
// This is a temporary solution - in production you would use a database
let latestDebugInfo = null;

// Helper function to set debug info from analyze-product function
export function setDebugInfo(info) {
  latestDebugInfo = info;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Fetching GPT debug information...");
    
    // In a real implementation, you would retrieve this from a database
    // For now we'll use the mock data as a placeholder
    const debugInfo = {
      request: {
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a product analyzer that specializes in identifying Canadian products. Analyze the image and determine if this product is made in Canada by a Canadian company. You need to provide detailed information in JSON format.'
          },
          {
            role: 'user',
            content: [
              { 
                type: 'text', 
                text: 'Analyze this product and tell me if it is Canadian-made.' 
              },
              {
                type: 'image_url',
                image_url: {
                  url: 'data:image/jpeg;base64,...[IMAGE DATA TRUNCATED]...'
                }
              }
            ]
          }
        ],
        response_format: { type: 'json_object' }
      },
      response: {
        id: 'chatcmpl-123456789',
        object: 'chat.completion',
        created: Date.now(),
        model: 'gpt-4o',
        usage: {
          prompt_tokens: 1024,
          completion_tokens: 512,
          total_tokens: 1536
        },
        choices: [
          {
            message: {
              role: 'assistant',
              content: '{"isCanadian":true,"product":"Maple Syrup","company":"Canadian Farms Ltd","confidence":95,"origin":"Quebec, Canada","companyDetails":"Founded in 1950, based in Montreal","notes":"The product has a Canadian maple leaf logo and clearly states \'Product of Canada\' on the label.","alternatives":[{"name":"Maple Grove","description":"Another Canadian brand","location":"Ontario","website":"www.maplegrove.ca"}]}'
            },
            finish_reason: 'stop',
            index: 0
          }
        ]
      },
      parsedContent: {
        isCanadian: true,
        product: "Maple Syrup",
        company: "Canadian Farms Ltd",
        confidence: 95,
        origin: "Quebec, Canada",
        companyDetails: "Founded in 1950, based in Montreal",
        notes: "The product has a Canadian maple leaf logo and clearly states 'Product of Canada' on the label.",
        alternatives: [
          {
            name: "Maple Grove",
            description: "Another Canadian brand",
            location: "Ontario",
            website: "www.maplegrove.ca"
          }
        ]
      },
      finalResult: {
        result: {
          isCanadian: true,
          product: "Maple Syrup",
          company: "Canadian Farms Ltd",
          confidence: 95,
          details: {
            origin: "Quebec, Canada",
            company: "Founded in 1950, based in Montreal",
            notes: "The product has a Canadian maple leaf logo and clearly states 'Product of Canada' on the label."
          }
        },
        alternatives: [
          {
            name: "Maple Grove",
            description: "Another Canadian brand",
            location: "Ontario",
            website: "www.maplegrove.ca"
          }
        ]
      },
      timestamp: new Date().toISOString()
    };

    console.log("Returning debug info to frontend");
    return new Response(JSON.stringify(debugInfo), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error in gpt-debug function:', error);
    return new Response(
      JSON.stringify({ 
        error: `Failed to retrieve debug info: ${error.message}`
      }),
      { 
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
