import { handleCors, corsHeaders } from './cors.js';
import { validateAssessmentRequest } from './validation.js';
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

  // Parse body
  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body' }, 400, corsHdrs);
  }

  // Validate input
  const validation = validateAssessmentRequest(body);
  if (!validation.valid) {
    return jsonResponse({ error: validation.error }, 400, corsHdrs);
  }

  const { resumeText, jobText, jobImage, language } = validation.data;

  // Check Gemini key
  if (!env.GEMINI_API_KEY) {
    console.error('GEMINI_API_KEY not configured');
    return jsonResponse({ error: 'AI service not configured' }, 503, corsHdrs);
  }

  // Call Gemini
  let geminiData;
  try {
    geminiData = await callGemini({
      apiKey: env.GEMINI_API_KEY,
      model: env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
      resumeText,
      jobText,
      jobImage,
      language,
    });
  } catch (err) {
    if (err.status === 429) {
      return jsonResponse({ error: 'AI service quota exceeded. Try again later.' }, 429, corsHdrs);
    }
    if (err.status && err.status >= 500) {
      return jsonResponse({ error: 'AI service temporarily unavailable.' }, 502, corsHdrs);
    }
    console.error('Gemini error:', err.message);
    return jsonResponse({ error: 'AI service error' }, 502, corsHdrs);
  }

  // Validate Gemini response structure
  if (!geminiData || !Array.isArray(geminiData.requirements)) {
    console.error('Invalid Gemini response structure');
    return jsonResponse({ error: 'Invalid AI response' }, 502, corsHdrs);
  }

  // Calculate suitability score
  const result = calculateSuitability(geminiData);

  return jsonResponse(result, 200, corsHdrs);
}

function jsonResponse(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers },
  });
}
