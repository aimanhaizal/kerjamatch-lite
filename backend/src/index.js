import { handleCors, corsHeaders, isOriginAllowed } from './cors.js';
import { validateAssessmentRequest, validateRequestEnvelope } from './validation.js';
import { validateGeminiResponse } from './responseValidation.js';
import { callGemini } from './gemini.js';
import { calculateSuitability } from './assessment.js';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return handleCors(request, env);
    }

    // GET /health
    if (pathname === '/health' && request.method === 'GET') {
      return new Response(JSON.stringify({ status: 'ok' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', ...corsHeaders(request, env) },
      });
    }

    // POST /api/assess
    if (pathname === '/api/assess' && request.method === 'POST') {
      return handleAssess(request, env);
    }

    // 404
    return new Response(JSON.stringify({ error: 'Not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json', ...corsHeaders(request, env) },
    });
  },
};

async function handleAssess(request, env) {
  const corsHdrs = corsHeaders(request, env);

  // Enforce CORS on actual POST requests (not just preflight)
  if (!isOriginAllowed(request, env)) {
    return jsonResponse({ error: 'Origin not allowed' }, 403, corsHdrs);
  }

  // Rate limiting (if configured)
  if (env.RATE_LIMITER) {
    const clientIP = request.headers.get('CF-Connecting-IP') || 'unknown';
    const { success } = await env.RATE_LIMITER.limit({ key: clientIP });
    
    if (!success) {
      return jsonResponse(
        { error: 'Rate limit exceeded. Please try again later.' },
        429,
        { ...corsHdrs, 'Retry-After': '60' }
      );
    }
  }

  // Validate request envelope (content-type, body size, JSON parsing)
  const envelope = await validateRequestEnvelope(request);
  if (!envelope.valid) {
    return jsonResponse({ error: envelope.error }, envelope.status, corsHdrs);
  }

  // Validate input fields
  const validation = validateAssessmentRequest(envelope.body);
  if (!validation.valid) {
    return jsonResponse({ error: validation.error }, 400, corsHdrs);
  }

  const { resumeText, jobText, jobImage, language } = validation.data;

  // Check required environment variables
  if (!env.GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY not configured');
    return jsonResponse({ error: 'AI service not configured' }, 503, corsHdrs);
  }

  if (!env.GEMINI_MODEL) {
    console.error('GEMINI_MODEL not configured');
    return jsonResponse({ error: 'AI model not configured' }, 503, corsHdrs);
  }

  // Call Gemini
  let geminiData;
  try {
    geminiData = await callGemini({
      apiKey: env.GEMINI_API_KEY,
      model: env.GEMINI_MODEL,
      resumeText,
      jobText,
      jobImage,
      language,
      timeoutMs: parseInt(env.GEMINI_TIMEOUT_MS) || 30000,
    });
  } catch (err) {
    if (err.status === 429) {
      return jsonResponse({ error: 'AI service quota exceeded. Try again later.' }, 429, corsHdrs);
    }
    if (err.status === 504) {
      return jsonResponse({ error: 'AI service request timed out' }, 504, corsHdrs);
    }
    if (err.status && err.status >= 500) {
      return jsonResponse({ error: 'AI service temporarily unavailable.' }, 502, corsHdrs);
    }
    console.error('Gemini error:', err.message);
    return jsonResponse({ error: 'AI service error' }, 502, corsHdrs);
  }

  // Validate Gemini response structure strictly
  const responseValidation = validateGeminiResponse(geminiData);
  if (!responseValidation.valid) {
    console.error('Invalid Gemini response:', responseValidation.error);
    return jsonResponse({ error: 'Invalid AI response' }, 502, corsHdrs);
  }

  // Calculate suitability score with validated data
  const result = calculateSuitability(responseValidation.data, language);

  return jsonResponse(result, 200, corsHdrs);
}

function jsonResponse(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}
