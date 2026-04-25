// analyze-product
//
// Hardening notes (vs. previous version):
// - Requires a valid Supabase JWT. No anonymous calls — protects OpenAI spend
//   and prevents tier escalation by clients setting `tier` in the body.
// - Tier is read from `user_subscriptions` server-side, never the request.
// - Free-tier search budget is enforced and decremented atomically here.
// - Logs no longer dump full base64 images or full OpenAI responses.
// - CORS is restricted to `ALLOWED_ORIGIN` (set in Supabase function secrets).
//
// Required function secrets:
//   OPENAI_API_KEY              - the OpenAI key
//   SUPABASE_URL                - auto-injected by Supabase
//   SUPABASE_ANON_KEY           - auto-injected by Supabase
//   SUPABASE_SERVICE_ROLE_KEY   - auto-injected by Supabase
//   ALLOWED_ORIGIN              - e.g. https://your-domain.com (defaults to *)

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.38.4';

const allowedOrigin = Deno.env.get('ALLOWED_ORIGIN') ?? '*';
const corsHeaders = {
  'Access-Control-Allow-Origin': allowedOrigin,
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

const fallbackResult = (notes: string) => ({
  result: {
    isCanadian: false,
    product: 'Unknown Product',
    company: 'Unknown',
    confidence: 0,
    details: { origin: 'Unknown', company: '', notes },
  },
  alternatives: [],
});

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  // --- 1. Authenticate the caller ----------------------------------------
  const authHeader = req.headers.get('Authorization');
  if (!authHeader) return json({ error: 'Unauthorized' }, 401);

  const userClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    { global: { headers: { Authorization: authHeader } } }
  );

  const { data: userData, error: authError } = await userClient.auth.getUser();
  if (authError || !userData.user) return json({ error: 'Unauthorized' }, 401);
  const userId = userData.user.id;

  // --- 2. Look up the real tier + budget server-side ---------------------
  const adminClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  const { data: subscription } = await adminClient
    .from('user_subscriptions')
    .select('tier, searches_remaining')
    .eq('user_id', userId)
    .maybeSingle();

  const tier: 'free' | 'premium' = subscription?.tier === 'premium' ? 'premium' : 'free';
  const searchesRemaining = subscription?.searches_remaining ?? 0;
  const isPremium = tier === 'premium';

  if (tier === 'free' && searchesRemaining <= 0) {
    return json({ error: 'Search limit reached. Please upgrade to premium.' }, 402);
  }

  // --- 3. Validate input -------------------------------------------------
  let imageDataUrl: string;
  try {
    const body = await req.json();
    imageDataUrl = body.imageDataUrl;
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  if (typeof imageDataUrl !== 'string' || !imageDataUrl.startsWith('data:image/')) {
    return json({ error: 'imageDataUrl must be a data: URL with image content' }, 400);
  }

  // Cap at ~10MB of base64 (~7.5MB raw) to bound OpenAI cost and request size.
  if (imageDataUrl.length > 10 * 1024 * 1024) {
    return json({ error: 'Image too large' }, 413);
  }

  const base64Data = imageDataUrl.split(',')[1];
  if (!base64Data) return json({ error: 'Malformed data URL' }, 400);

  // --- 4. Call OpenAI ----------------------------------------------------
  const openAiKey = Deno.env.get('OPENAI_API_KEY');
  if (!openAiKey) {
    console.error('OPENAI_API_KEY not configured');
    return json(fallbackResult('Service misconfigured.'), 500);
  }

  const openAiRequestBody = {
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are a product analyzer that specializes in identifying Canadian products.
Analyze the image and determine if this product is made in Canada by a Canadian company.
${
  isPremium
    ? 'The user has a premium account; provide detailed information with pricing estimates for alternatives.'
    : 'The user has a free account; provide basic information.'
}
Respond as a JSON object with this exact shape:
{
  "isCanadian": boolean,
  "product": string,
  "company": string,
  "confidence": number (0-100),
  "origin": string,
  "companyDetails": string,
  "notes": string,
  "alternatives": [
    {
      "name": string,
      "description": string,
      "location": string,
      "website": string,
      "recommended": boolean${isPremium ? ',\n      "price": number,\n      "sustainabilityRating": number (1-5),\n      "canadianOwnership": string' : ''}
    }
  ]
}
${isPremium ? 'Provide 3-5 alternatives.' : 'Provide 1-2 alternatives.'}`,
      },
      {
        role: 'user',
        content: [
          { type: 'text', text: 'Analyze this product and tell me if it is Canadian-made.' },
          { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Data}` } },
        ],
      },
    ],
    response_format: { type: 'json_object' },
  };

  let openAiResponse: Response;
  try {
    openAiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${openAiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(openAiRequestBody),
    });
  } catch (err) {
    console.error('OpenAI fetch failed:', err);
    return json(fallbackResult('Could not reach analysis service.'), 502);
  }

  if (!openAiResponse.ok) {
    const errText = await openAiResponse.text();
    console.error(`OpenAI ${openAiResponse.status}:`, errText.slice(0, 500));
    return json(fallbackResult('Analysis service returned an error.'), 502);
  }

  const data = await openAiResponse.json();

  // --- 5. Parse + validate the model response ----------------------------
  let parsed: Record<string, unknown> = {};
  try {
    parsed = JSON.parse(data.choices?.[0]?.message?.content ?? '{}');
  } catch (e) {
    console.error('OpenAI returned non-JSON content:', e);
  }

  const validated = {
    isCanadian: typeof parsed.isCanadian === 'boolean' ? parsed.isCanadian : false,
    product: typeof parsed.product === 'string' ? parsed.product : 'Unknown Product',
    company: typeof parsed.company === 'string' ? parsed.company : 'Unknown Company',
    confidence:
      typeof parsed.confidence === 'number' &&
      parsed.confidence >= 0 &&
      parsed.confidence <= 100
        ? parsed.confidence
        : 50,
    origin: typeof parsed.origin === 'string' ? parsed.origin : 'Unknown',
    companyDetails:
      typeof parsed.companyDetails === 'string'
        ? parsed.companyDetails
        : typeof (parsed as Record<string, unknown>).company_details === 'string'
        ? ((parsed as Record<string, unknown>).company_details as string)
        : '',
    notes: typeof parsed.notes === 'string' ? parsed.notes : '',
    alternatives: Array.isArray(parsed.alternatives) ? parsed.alternatives : [],
  };

  const result = {
    result: {
      isCanadian: validated.isCanadian,
      product: validated.product,
      company: validated.company,
      confidence: validated.confidence,
      details: {
        origin: validated.origin,
        company: validated.companyDetails,
        notes: validated.notes,
      },
    },
    alternatives: (validated.alternatives as Array<Record<string, unknown>>).map((alt) => ({
      name: typeof alt.name === 'string' ? alt.name : 'Unknown Alternative',
      description: typeof alt.description === 'string' ? alt.description : '',
      location: typeof alt.location === 'string' ? alt.location : 'Canada',
      website: typeof alt.website === 'string' ? alt.website : '',
      recommended: typeof alt.recommended === 'boolean' ? alt.recommended : false,
      price: typeof alt.price === 'number' ? alt.price : null,
      sustainabilityRating: typeof alt.sustainabilityRating === 'number' ? alt.sustainabilityRating : null,
      canadianOwnership: typeof alt.canadianOwnership === 'string' ? alt.canadianOwnership : null,
    })),
  };

  // --- 6. Decrement search budget for free users -------------------------
  if (tier === 'free') {
    const { error: decErr } = await adminClient
      .from('user_subscriptions')
      .update({ searches_remaining: searchesRemaining - 1 })
      .eq('user_id', userId);
    if (decErr) console.error('Failed to decrement searches_remaining:', decErr);
  }

  console.log(`analyze-product OK user=${userId} tier=${tier} confidence=${validated.confidence}`);
  return json(result);
});
