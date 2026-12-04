# KerjaMatch Lite — Backend

Cloudflare Worker providing the assessment API for KerjaMatch Lite.

## Setup

### Prerequisites

- Node.js 18+
- npm

### Install dependencies

```bash
cd backend
npm install
```

### Configure secrets

Copy the example secrets file for local development:

```bash
cp .dev.vars.example .dev.vars
```

Edit `.dev.vars` and add your Gemini API key:

```
GEMINI_API_KEY=your_actual_key_here
GEMINI_MODEL=gemini-3.5-flash-lite
ALLOWED_ORIGINS=http://localhost:3000
```

**Never commit `.dev.vars` to version control.**

### Gemini model configuration

The exact model identifier for Gemini 3.5 Flash Lite must be verified before live use. Check the [Google AI documentation](https://ai.google.dev/models) for the current model ID.

Set `GEMINI_MODEL` in `.dev.vars` (local) or as a Worker variable (production).

### Configure CORS

Set `ALLOWED_ORIGINS` to a comma-separated list of allowed origins:

```
ALLOWED_ORIGINS=https://kerjamatch.pages.dev,http://localhost:3000
```

Leave empty to allow all origins (development only).

## API Endpoints

### GET /health

Returns worker health status.

**Response:**
```json
{ "status": "ok" }
```

### POST /api/assess

Performs a job suitability assessment.

**Request body (JSON):**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `resumeText` | string | Yes | Candidate resume text (max 30,000 chars) |
| `jobText` | string | No* | Job description text (max 15,000 chars) |
| `jobImage` | object | No* | `{ mimeType: string, data: string }` — base64 image (max 3 MB decoded) |
| `language` | string | No | `"en"` (default) or `"bm"` for Bahasa Malaysia |

*At least one of `jobText` or `jobImage` is required.

**Response (200):**

```json
{
  "job_title": "Software Engineer",
  "company_name": "Example Sdn Bhd",
  "location": "Kuala Lumpur",
  "salary": "RM 5,000 - 7,000",
  "requirements": [
    {
      "description": "Bachelor's degree in Computer Science",
      "importance": "mandatory",
      "status": "meets",
      "evidence": "BSc Computer Science, University of Malaya 2022",
      "explanation": "Candidate has a relevant degree."
    },
    {
      "description": "3 years experience",
      "importance": "mandatory",
      "status": "partial",
      "evidence": "2 years experience",
      "explanation": "Has 2 of 3 required years."
    }
  ],
  "suitability_score": 67,
  "score_explanation": "Based on 4 requirement(s): 6 total weighted points, 4 earned.",
  "unmet_mandatory": [],
  "unverified_mandatory": ["Professional certification"],
  "partial_mandatory": ["3 years experience"],
  "strengths": ["Relevant degree", "2 years experience"],
  "gaps": ["No cloud certification"],
  "recommendations": ["Consider obtaining AWS certification"]
}
```

**Error responses:**

| Status | Meaning |
|--------|---------|
| 400 | Invalid input (missing fields, wrong types, oversized content) |
| 403 | Origin not allowed (CORS enforcement) |
| 413 | Request body exceeds 5 MiB limit |
| 429 | Gemini API quota exceeded |
| 502 | Gemini API error or invalid response |
| 503 | AI service or model not configured |
| 504 | Gemini API request timed out |

## Local development

```bash
npm run dev
```

## Deploy to Cloudflare

```bash
# Set the API key as a secret
npx wrangler secret put GEMINI_API_KEY

# Deploy
npm run deploy
```

## Testing

Tests use Node.js built-in test runner with mocked Gemini responses:

```bash
npm test
```

## Security notes

- **CORS is NOT authentication or API abuse protection.** CORS only controls which browser origins can access the API. Server-side rate limiting must be implemented separately.
- **Rate limiting is MANDATORY before public deployment.** Not yet implemented. Add request rate limits before going live.
- **Abuse protection is MANDATORY before public deployment.** Not yet implemented. Add additional protections before going live.
- **Gemini free-tier data-use restrictions must be verified before processing real personal resumes.** Confirm that the free tier allows processing of personal data for your use case.
- Resume and job advertisement content is treated as untrusted data. Instructions embedded in resumes or job ads are ignored.
- The Gemini API key is stored as a Worker secret and never exposed to clients.
- API key is passed via `x-goog-api-key` header, not URL query parameter.
- Request timeout is configurable via `GEMINI_TIMEOUT_MS` (default: 30000ms).
