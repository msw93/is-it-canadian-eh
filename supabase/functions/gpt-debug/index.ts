
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Helper to get the most recent log entry for a specific pattern
async function getLastExecution() {
  // Store the debug info that will be returned
  let debugInfo = {
    request: null,
    response: null,
    parsedContent: null,
    finalResult: null,
    timestamp: null
  };
  
  try {
    // This is a mock implementation since we don't have direct access to logs
    // In a real system, you would use a database or log storage system
    // For now, we'll use a placeholder with example data structure
    debugInfo = {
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

    return debugInfo;
  } catch (error) {
    console.error("Error retrieving debug information:", error);
    throw error;
  }
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("Fetching GPT debug information...");
    const debugInfo = await getLastExecution();
    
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
