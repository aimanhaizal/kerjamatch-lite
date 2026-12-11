/**
 * Tests for KerjaMatch Lite backend.
 *
 * Uses Node.js built-in test runner. Mocks global fetch for Gemini responses.
 */

import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

// ---- Mock fetch ----
let originalFetch;

function setMockFetch(impl) {
  globalThis.fetch = impl;
}

function restoreFetch() {
  globalThis.fetch = originalFetch;
}

// Helper to create a Gemini success response
function geminiResponse(data) {
  return {
    candidates: [{
      content: {
        parts: [{ text: JSON.stringify(data) }],
      },
      finishReason: 'STOP',
    }],
  };
}

// Sample valid Gemini assessment data (passes strict validation)
const sampleAssessment = {
  job_title: 'Software Engineer',
  company_name: 'Example Sdn Bhd',
  location: 'Kuala Lumpur',
  salary: 'RM 5,000 - 7,000',
  requirements: [
    {
      description: "Bachelor's degree in CS",
      importance: 'mandatory',
      status: 'meets',
      evidence: 'BSc CS, UM 2022',
      explanation: 'Has relevant degree.',
    },
    {
      description: '3 years experience',
      importance: 'mandatory',
      status: 'partial',
      evidence: '2 years experience',
      explanation: 'Has 2 of 3 required years.',
    },
    {
      description: 'AWS certification',
      importance: 'preferred',
      status: 'not_met',
      evidence: '',
      explanation: 'No AWS cert mentioned.',
    },
    {
      description: 'Team leadership',
      importance: 'preferred',
      status: 'meets',
      evidence: 'Led team of 3',
      explanation: 'Has leadership experience.',
    },
  ],
  strengths: ['Relevant degree', 'Leadership experience'],
  gaps: ['No AWS certification'],
  recommendations: ['Obtain AWS certification'],
};

// Minimal valid PNG (1x1 transparent pixel)
const VALID_PNG_BASE64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// ---- Import worker and modules ----
let worker;
let calculateSuitability;
let validateAssessmentRequest;
let validateGeminiResponse;

beforeEach(async () => {
  originalFetch = globalThis.fetch;
  // Re-import modules fresh for each test
  const indexMod = await import('../backend/src/index.js?_=' + Date.now());
  worker = indexMod.default;
  const assessMod = await import('../backend/src/assessment.js?_=' + Date.now());
  calculateSuitability = assessMod.calculateSuitability;
  const valMod = await import('../backend/src/validation.js?_=' + Date.now());
  validateAssessmentRequest = valMod.validateAssessmentRequest;
  const respValMod = await import('../backend/src/responseValidation.js?_=' + Date.now());
  validateGeminiResponse = respValMod.validateGeminiResponse;
});

afterEach(() => {
  restoreFetch();
});

// ---- Test environment ----
function makeEnv(overrides = {}) {
  return {
    GEMINI_API_KEY: 'test-key',
    GEMINI_MODEL: 'gemini-3.5-flash-lite',
    ALLOWED_ORIGINS: 'http://localhost:3000',
    ...overrides,
  };
}

function makeRequest(method, pathname, body = null, headers = {}) {
  const opts = { method, headers: { ...headers } };
  // Add Origin header for CORS (use allowed origin by default)
  if (!opts.headers['Origin']) {
    opts.headers['Origin'] = 'http://localhost:3000';
  }
  if (body !== null) {
    opts.body = typeof body === 'string' ? body : JSON.stringify(body);
    if (!opts.headers['Content-Type']) {
      opts.headers['Content-Type'] = 'application/json';
    }
  }
  return new Request(`https://worker.example.com${pathname}`, opts);
}

// =============================================================
// Tests
// =============================================================

describe('GET /health', () => {
  it('returns 200 with status ok', async () => {
    const req = makeRequest('GET', '/health');
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.deepEqual(data, { status: 'ok' });
  });
});

describe('POST /api/assess — valid text assessment', () => {
  it('returns assessment with suitability score', async () => {
    setMockFetch(async () => new Response(JSON.stringify(geminiResponse(sampleAssessment)), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'John Doe. BSc CS. 2 years experience.',
      jobText: 'Software Engineer. Degree required. 3 years exp.',
      language: 'en',
    });

    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 200);
    const data = await res.json();

    assert.equal(data.job_title, 'Software Engineer');
    assert.equal(typeof data.suitability_score, 'number');
    assert.ok(Array.isArray(data.requirements));
    assert.equal(data.requirements.length, 4);
    assert.ok(Array.isArray(data.partial_mandatory));
  });
});

describe('POST /api/assess — valid image assessment', () => {
  it('accepts jobImage and returns assessment', async () => {
    setMockFetch(async (url, opts) => {
      // Verify image was sent to Gemini
      const body = JSON.parse(opts.body);
      const parts = body.contents[0].parts;
      const hasImage = parts.some((p) => p.inline_data);
      assert.ok(hasImage, 'Image should be included in Gemini request');

      // Verify x-goog-api-key header is used
      assert.equal(opts.headers['x-goog-api-key'], 'test-key');

      return new Response(JSON.stringify(geminiResponse(sampleAssessment)), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Jane Doe. 5 years experience.',
      jobImage: {
        mimeType: 'image/png',
        data: VALID_PNG_BASE64,
      },
      language: 'bm',
    });

    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(typeof data.suitability_score, 'number');
  });
});

describe('Weighted suitability score calculation', () => {
  it('calculates correct weighted percentage', () => {
    // mandatory meets: 2 * 1 = 2
    // mandatory partial: 2 * 0.5 = 1
    // preferred not_met: 1 * 0 = 0
    // preferred meets: 1 * 1 = 1
    // total weight = 2 + 2 + 1 + 1 = 6
    // earned = 2 + 1 + 0 + 1 = 4
    // score = round(4/6 * 100) = 67
    const result = calculateSuitability(sampleAssessment, 'en');
    assert.equal(result.suitability_score, 67);
  });

  it('scores 100 when all requirements are met', () => {
    const data = {
      requirements: [
        { description: 'A', importance: 'mandatory', status: 'meets', evidence: 'x', explanation: 'y' },
        { description: 'B', importance: 'preferred', status: 'meets', evidence: 'x', explanation: 'y' },
      ],
    };
    const result = calculateSuitability(data, 'en');
    assert.equal(result.suitability_score, 100);
  });

  it('scores 0 when all requirements are not met', () => {
    const data = {
      requirements: [
        { description: 'A', importance: 'mandatory', status: 'not_met', evidence: '', explanation: 'y' },
        { description: 'B', importance: 'preferred', status: 'not_met', evidence: '', explanation: 'y' },
      ],
    };
    const result = calculateSuitability(data, 'en');
    assert.equal(result.suitability_score, 0);
  });
});

describe('Unverified mandatory requirement', () => {
  it('flags unverified mandatory requirements separately', () => {
    const data = {
      requirements: [
        { description: 'Degree', importance: 'mandatory', status: 'unverified', evidence: '', explanation: 'Not mentioned' },
        { description: 'Experience', importance: 'mandatory', status: 'meets', evidence: '5 years', explanation: 'Has experience' },
      ],
      strengths: [],
      gaps: [],
      recommendations: [],
    };
    const result = calculateSuitability(data, 'en');
    assert.deepEqual(result.unverified_mandatory, ['Degree']);
    assert.deepEqual(result.unmet_mandatory, []);
    assert.deepEqual(result.partial_mandatory, []);
    assert.equal(result.suitability_score, 50);
  });
});

describe('Partial mandatory requirements', () => {
  it('flags partial mandatory requirements separately', () => {
    const data = {
      requirements: [
        { description: '5 years exp', importance: 'mandatory', status: 'partial', evidence: '3 years', explanation: 'Partial' },
        { description: 'Degree', importance: 'mandatory', status: 'meets', evidence: 'BSc', explanation: 'Has degree' },
      ],
      strengths: [],
      gaps: [],
      recommendations: [],
    };
    const result = calculateSuitability(data, 'en');
    assert.deepEqual(result.partial_mandatory, ['5 years exp']);
    assert.deepEqual(result.unmet_mandatory, []);
    assert.deepEqual(result.unverified_mandatory, []);
  });
});

describe('Bahasa Malaysia score explanation', () => {
  it('returns BM explanation when language is bm', () => {
    const data = {
      requirements: [],
      strengths: [],
      gaps: [],
      recommendations: [],
    };
    const result = calculateSuitability(data, 'bm');
    assert.ok(result.score_explanation.includes('Tiada syarat jawatan'));
  });

  it('returns English explanation when language is en', () => {
    const data = {
      requirements: [],
      strengths: [],
      gaps: [],
      recommendations: [],
    };
    const result = calculateSuitability(data, 'en');
    assert.ok(result.score_explanation.includes('No assessable'));
  });
});

describe('No assessable requirements', () => {
  it('returns null score with explanation', () => {
    const data = {
      requirements: [],
      strengths: [],
      gaps: [],
      recommendations: [],
    };
    const result = calculateSuitability(data, 'en');
    assert.equal(result.suitability_score, null);
    assert.ok(result.score_explanation.length > 0);
  });

  it('returns null score when requirements have invalid importance', () => {
    const data = {
      requirements: [
        { description: 'Something', importance: 'unknown', status: 'meets', evidence: 'x', explanation: 'y' },
      ],
    };
    const result = calculateSuitability(data, 'en');
    assert.equal(result.suitability_score, null);
  });
});

describe('Invalid or oversized input', () => {
  it('rejects missing resumeText', async () => {
    const req = makeRequest('POST', '/api/assess', {
      jobText: 'Some job',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects empty resumeText', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: '   ',
      jobText: 'Some job',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects missing both jobText and jobImage', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Some resume',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects oversized resumeText', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'x'.repeat(30001),
      jobText: 'Some job',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects oversized jobText', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Some resume',
      jobText: 'x'.repeat(15001),
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects invalid image mimeType', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Some resume',
      jobImage: { mimeType: 'image/gif', data: 'AAAA' },
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects invalid base64 in image data', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Some resume',
      jobImage: { mimeType: 'image/png', data: '!!!not-base64!!!' },
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects invalid base64 padding', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Some resume',
      jobImage: { mimeType: 'image/png', data: VALID_PNG_BASE64.slice(0, -1) }, // Remove padding
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects image MIME signature mismatch', async () => {
    // PNG data but claiming JPEG
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Some resume',
      jobImage: { mimeType: 'image/jpeg', data: VALID_PNG_BASE64 },
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.ok(data.error.includes('does not match'));
  });

  it('rejects invalid language', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Some resume',
      jobText: 'Some job',
      language: 'fr',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects non-string jobText type', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Some resume',
      jobText: 123,
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects invalid JSON body', async () => {
    const req = new Request('https://worker.example.com/api/assess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Origin': 'http://localhost:3000' },
      body: 'not json',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects missing Content-Type', async () => {
    const req = new Request('https://worker.example.com/api/assess', {
      method: 'POST',
      headers: { 'Origin': 'http://localhost:3000' },
      body: JSON.stringify({ resumeText: 'x', jobText: 'y' }),
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects oversized request body', async () => {
    // Create a body larger than 5 MiB (5 * 1024 * 1024 = 5,242,880 bytes)
    const largeBody = JSON.stringify({
      resumeText: 'x'.repeat(30000),
      jobText: 'x'.repeat(15000),
      jobImage: { mimeType: 'image/png', data: 'A'.repeat(5 * 1024 * 1024) }, // 5 MB of base64
    });

    const req = new Request('https://worker.example.com/api/assess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Origin': 'http://localhost:3000' },
      body: largeBody,
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 413);
  });
});

describe('Invalid Gemini response', () => {
  it('returns 502 when Gemini returns non-JSON', async () => {
    setMockFetch(async () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: 'not json' }] } }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume text',
      jobText: 'Job text',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 502);
  });

  it('returns 502 when Gemini returns missing requirements array', async () => {
    setMockFetch(async () => new Response(JSON.stringify(geminiResponse({
      job_title: 'Test',
    })), { status: 200, headers: { 'Content-Type': 'application/json' } }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume text',
      jobText: 'Job text',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 502);
  });

  it('returns 502 for malformed requirement objects', async () => {
    setMockFetch(async () => new Response(JSON.stringify(geminiResponse({
      requirements: [
        { description: 'Test', importance: 'mandatory' }, // missing status, evidence, explanation
      ],
      strengths: [],
      gaps: [],
      recommendations: [],
    })), { status: 200, headers: { 'Content-Type': 'application/json' } }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume text',
      jobText: 'Job text',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 502);
  });

  it('returns 502 for invalid requirement enums', async () => {
    setMockFetch(async () => new Response(JSON.stringify(geminiResponse({
      requirements: [
        { description: 'Test', importance: 'invalid', status: 'meets', evidence: 'x', explanation: 'y' },
      ],
      strengths: [],
      gaps: [],
      recommendations: [],
    })), { status: 200, headers: { 'Content-Type': 'application/json' } }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume text',
      jobText: 'Job text',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 502);
  });

  it('returns 502 for invalid array contents', async () => {
    setMockFetch(async () => new Response(JSON.stringify(geminiResponse({
      requirements: [],
      strengths: ['valid', 123], // number instead of string
      gaps: [],
      recommendations: [],
    })), { status: 200, headers: { 'Content-Type': 'application/json' } }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume text',
      jobText: 'Job text',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 502);
  });

  it('returns 502 for incomplete Gemini response', async () => {
    setMockFetch(async () => new Response(JSON.stringify({
      candidates: [{
        content: { parts: [{ text: '{}' }] },
        finishReason: 'MAX_TOKENS',
      }],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume text',
      jobText: 'Job text',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 502);
  });
});

describe('Gemini quota error', () => {
  it('returns 429 when Gemini returns 429', async () => {
    setMockFetch(async () => new Response('{}', { status: 429 }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume text',
      jobText: 'Job text',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 429);
    const data = await res.json();
    assert.ok(data.error.includes('quota'));
  });
});

describe('Gemini timeout', () => {
  it('returns 504 when request times out', async () => {
    setMockFetch(async (url, opts) => {
      // Check if signal is aborted
      if (opts.signal) {
        return new Promise((resolve, reject) => {
          opts.signal.addEventListener('abort', () => {
            const err = new Error('Aborted');
            err.name = 'AbortError';
            reject(err);
          });
          // Never resolve normally
          setTimeout(() => resolve(new Response('{}', { status: 200 })), 1000);
        });
      }
      return new Response('{}', { status: 200 });
    });

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume text',
      jobText: 'Job text',
    });
    const res = await worker.fetch(req, makeEnv({ GEMINI_TIMEOUT_MS: '50' }));
    assert.equal(res.status, 504);
    const data = await res.json();
    assert.ok(data.error.includes('timed out'));
  });
});

describe('CORS enforcement', () => {
  it('returns 204 for allowed origin on OPTIONS', async () => {
    const req = new Request('https://worker.example.com/api/assess', {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:3000' },
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'http://localhost:3000');
  });

  it('returns 403 for disallowed origin on OPTIONS', async () => {
    const req = new Request('https://worker.example.com/api/assess', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example.com' },
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 403);
  });

  it('returns 403 for disallowed origin on actual POST', async () => {
    let geminiCalled = false;
    setMockFetch(async () => {
      geminiCalled = true;
      return new Response('{}', { status: 200 });
    });

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume',
      jobText: 'Job',
    }, { Origin: 'https://evil.example.com' });

    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 403);
    assert.equal(geminiCalled, false, 'Gemini should not be called for disallowed origin');
  });

  it('allows all origins when ALLOWED_ORIGINS is empty', async () => {
    const req = new Request('https://worker.example.com/health', {
      method: 'OPTIONS',
      headers: { Origin: 'https://any.example.com' },
    });
    const res = await worker.fetch(req, makeEnv({ ALLOWED_ORIGINS: '' }));
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), '*');
  });

  it('includes Vary: Origin when origins are restricted', async () => {
    const req = makeRequest('GET', '/health', null, { Origin: 'http://localhost:3000' });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.headers.get('Vary'), 'Origin');
  });
});

describe('Missing configuration', () => {
  it('returns 503 when GEMINI_API_KEY is not set', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume',
      jobText: 'Job',
    });
    const res = await worker.fetch(req, makeEnv({ GEMINI_API_KEY: '' }));
    assert.equal(res.status, 503);
  });

  it('returns 503 when GEMINI_MODEL is not set', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume',
      jobText: 'Job',
    });
    const res = await worker.fetch(req, makeEnv({ GEMINI_MODEL: '' }));
    assert.equal(res.status, 503);
  });
});

describe('404 handling', () => {
  it('returns 404 for unknown routes', async () => {
    const req = makeRequest('GET', '/unknown');
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 404);
  });
});

describe('Response validation', () => {
  it('validates requirement objects strictly', () => {
    const result = validateGeminiResponse({
      requirements: [
        { description: 'Test', importance: 'mandatory', status: 'meets', evidence: 'x', explanation: 'y' },
      ],
      strengths: [],
      gaps: [],
      recommendations: [],
    });
    assert.equal(result.valid, true);
  });

  it('rejects missing required fields in requirements', () => {
    const result = validateGeminiResponse({
      requirements: [
        { description: 'Test', importance: 'mandatory' },
      ],
    });
    assert.equal(result.valid, false);
  });

  it('rejects invalid enum values', () => {
    const result = validateGeminiResponse({
      requirements: [
        { description: 'Test', importance: 'mandatory', status: 'invalid', evidence: 'x', explanation: 'y' },
      ],
    });
    assert.equal(result.valid, false);
  });
});

describe('Rate limiting', () => {
  function makeMockRateLimiter(shouldSucceed = true) {
    return {
      limit: async ({ key }) => ({ success: shouldSucceed }),
    };
  }

  it('allows requests below the rate limit', async () => {
    setMockFetch(async () => new Response(JSON.stringify(geminiResponse(sampleAssessment)), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Test resume',
      jobText: 'Test job',
    });

    const env = makeEnv({
      RATE_LIMITER: makeMockRateLimiter(true),
    });

    const res = await worker.fetch(req, env);
    assert.equal(res.status, 200);
  });

  it('returns 429 when rate limit is exceeded', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Test resume',
      jobText: 'Test job',
    });

    const env = makeEnv({
      RATE_LIMITER: makeMockRateLimiter(false),
    });

    const res = await worker.fetch(req, env);
    assert.equal(res.status, 429);
    const data = await res.json();
    assert.equal(data.error, 'Rate limit exceeded. Please try again later.');
  });

  it('includes Retry-After header in 429 response', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Test resume',
      jobText: 'Test job',
    });

    const env = makeEnv({
      RATE_LIMITER: makeMockRateLimiter(false),
    });

    const res = await worker.fetch(req, env);
    assert.equal(res.status, 429);
    assert.equal(res.headers.get('Retry-After'), '60');
  });

  it('does not rate limit GET /health endpoint', async () => {
    const req = makeRequest('GET', '/health');

    const env = makeEnv({
      RATE_LIMITER: makeMockRateLimiter(false), // Would reject if checked
    });

    const res = await worker.fetch(req, env);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.deepEqual(data, { status: 'ok' });
  });

  it('works without rate limiter configured', async () => {
    setMockFetch(async () => new Response(JSON.stringify(geminiResponse(sampleAssessment)), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Test resume',
      jobText: 'Test job',
    });

    const env = makeEnv(); // No RATE_LIMITER

    const res = await worker.fetch(req, env);
    assert.equal(res.status, 200);
  });

  it('uses CF-Connecting-IP header for rate limit key', async () => {
    let capturedKey = null;
    const mockRateLimiter = {
      limit: async ({ key }) => {
        capturedKey = key;
        return { success: true };
      },
    };

    setMockFetch(async () => new Response(JSON.stringify(geminiResponse(sampleAssessment)), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }));

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Test resume',
      jobText: 'Test job',
    }, { 'CF-Connecting-IP': '192.168.1.1' });

    const env = makeEnv({
      RATE_LIMITER: mockRateLimiter,
    });

    await worker.fetch(req, env);
    assert.equal(capturedKey, '192.168.1.1');
  });

  it('rejects invalid requests before invoking Gemini when rate limited', async () => {
    let geminiCalled = false;
    setMockFetch(async () => {
      geminiCalled = true;
      return new Response(JSON.stringify(geminiResponse(sampleAssessment)), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    // Invalid request (missing required fields)
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Test resume',
      // Missing jobText or jobImage
    });

    const env = makeEnv({
      RATE_LIMITER: makeMockRateLimiter(false),
    });

    const res = await worker.fetch(req, env);
    assert.equal(res.status, 429); // Rate limit checked before validation
    assert.equal(geminiCalled, false);
  });
});
