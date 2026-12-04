/**
 * Tests for KerjaMatch Lite backend.
 *
 * Uses Node.js built-in test runner. Mocks global fetch for Gemini responses.
 */

import { describe, it, beforeEach, afterEach, mock } from 'node:test';
import assert from 'node:assert/strict';

// ---- Mock fetch ----
let originalFetch;
let mockFetchImpl;

function setMockFetch(impl) {
  mockFetchImpl = impl;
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
    }],
  };
}

// Sample valid Gemini assessment data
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

// ---- Import worker and modules ----
// Dynamic import after mocks are set
let worker;
let calculateSuitability;
let validateAssessmentRequest;

beforeEach(async () => {
  originalFetch = globalThis.fetch;
  // Re-import modules fresh for each test
  const indexMod = await import('../backend/src/index.js?_=' + Date.now());
  worker = indexMod.default;
  const assessMod = await import('../backend/src/assessment.js?_=' + Date.now());
  calculateSuitability = assessMod.calculateSuitability;
  const valMod = await import('../backend/src/validation.js?_=' + Date.now());
  validateAssessmentRequest = valMod.validateAssessmentRequest;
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
  if (body !== null) {
    opts.body = JSON.stringify(body);
    opts.headers['Content-Type'] = 'application/json';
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

      return new Response(JSON.stringify(geminiResponse(sampleAssessment)), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    });

    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Jane Doe. 5 years experience.',
      jobImage: {
        mimeType: 'image/png',
        data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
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
    const result = calculateSuitability(sampleAssessment);
    assert.equal(result.suitability_score, 67);
  });

  it('scores 100 when all requirements are met', () => {
    const data = {
      requirements: [
        { description: 'A', importance: 'mandatory', status: 'meets' },
        { description: 'B', importance: 'preferred', status: 'meets' },
      ],
    };
    const result = calculateSuitability(data);
    assert.equal(result.suitability_score, 100);
  });

  it('scores 0 when all requirements are not met', () => {
    const data = {
      requirements: [
        { description: 'A', importance: 'mandatory', status: 'not_met' },
        { description: 'B', importance: 'preferred', status: 'not_met' },
      ],
    };
    const result = calculateSuitability(data);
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
    const result = calculateSuitability(data);
    assert.deepEqual(result.unverified_mandatory, ['Degree']);
    assert.deepEqual(result.unmet_mandatory, []);
    // unverified counts as 0 multiplier
    // mandatory meets: 2*1=2, mandatory unverified: 2*0=0
    // total=4, earned=2, score=50
    assert.equal(result.suitability_score, 50);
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
    const result = calculateSuitability(data);
    assert.equal(result.suitability_score, null);
    assert.ok(result.score_explanation.length > 0);
  });

  it('returns null score when requirements have invalid importance', () => {
    const data = {
      requirements: [
        { description: 'Something', importance: 'unknown', status: 'meets' },
      ],
    };
    const result = calculateSuitability(data);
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

  it('rejects invalid language', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Some resume',
      jobText: 'Some job',
      language: 'fr',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
  });

  it('rejects invalid JSON body', async () => {
    const req = new Request('https://worker.example.com/api/assess', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 400);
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
      // no requirements array
    })), { status: 200, headers: { 'Content-Type': 'application/json' } }));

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

describe('CORS preflight', () => {
  it('returns 204 for allowed origin', async () => {
    const req = new Request('https://worker.example.com/api/assess', {
      method: 'OPTIONS',
      headers: { Origin: 'http://localhost:3000' },
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('Access-Control-Allow-Origin'), 'http://localhost:3000');
  });

  it('returns 403 for disallowed origin', async () => {
    const req = new Request('https://worker.example.com/api/assess', {
      method: 'OPTIONS',
      headers: { Origin: 'https://evil.example.com' },
    });
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 403);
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
});

describe('404 handling', () => {
  it('returns 404 for unknown routes', async () => {
    const req = makeRequest('GET', '/unknown');
    const res = await worker.fetch(req, makeEnv());
    assert.equal(res.status, 404);
  });
});

describe('Missing API key', () => {
  it('returns 503 when GEMINI_API_KEY is not set', async () => {
    const req = makeRequest('POST', '/api/assess', {
      resumeText: 'Resume',
      jobText: 'Job',
    });
    const res = await worker.fetch(req, makeEnv({ GEMINI_API_KEY: '' }));
    assert.equal(res.status, 503);
  });
});
