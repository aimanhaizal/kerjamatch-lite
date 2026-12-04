/**
 * CORS handling for Cloudflare Worker.
 *
 * NOTE: CORS is NOT authentication or API abuse protection.
 * It only controls which browser origins can access the API.
 * Server-side rate limiting must be implemented separately.
 */

export function getAllowedOrigins(env) {
  const raw = env.ALLOWED_ORIGINS || '';
  if (!raw.trim()) return [];
  return raw.split(',').map((o) => o.trim()).filter(Boolean);
}

export function isOriginAllowed(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = getAllowedOrigins(env);
  if (allowed.length === 0) return true; // no restriction when empty (for local CLI testing)
  return allowed.includes(origin);
}

export function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = getAllowedOrigins(env);

  let allowOrigin = '';
  if (allowed.length === 0) {
    allowOrigin = '*';
  } else if (allowed.includes(origin)) {
    allowOrigin = origin;
  }

  const headers = {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
  };

  // Add Vary: Origin when origin-specific responses are returned
  if (allowed.length > 0) {
    headers['Vary'] = 'Origin';
  }

  return headers;
}

export function handleCors(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = getAllowedOrigins(env);

  if (allowed.length > 0 && !allowed.includes(origin)) {
    return new Response(null, { status: 403 });
  }

  return new Response(null, {
    status: 204,
    headers: corsHeaders(request, env),
  });
}
