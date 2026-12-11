# KerjaMatch Lite

AI-assisted job suitability assessment tool for Malaysian job seekers.

## Overview

KerjaMatch Lite helps ordinary Malaysian job seekers understand how well their qualifications match a specific job opportunity. Users upload a resume and a job advertisement, then receive an explainable suitability assessment — not a probability of getting hired, but a structured comparison of matched and missing requirements.

The tool is designed for people with limited technical literacy who primarily use smartphones and discover jobs through social media, messaging apps and conventional job boards.

## Features

- Upload resume (PDF or DOCX) — parsed in the browser
- Upload job advertisement screenshot/photo or paste job description text
- AI-assisted suitability assessment with percentage score
- Matched qualifications, missing or unverified requirements, practical recommendations
- Local persistence via IndexedDB (resume data and assessment history)
- Bilingual support: English and Bahasa Malaysia
- No registration, no API keys, no software installation required
- Rate limiting: 5 requests per minute per IP address (approximate, location-specific)

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Static responsive web app (HTML/CSS/JS) |
| Hosting | MuleRun Pages |
| Backend | Cloudflare Worker (HTTPS API) |
| AI inference | Google Gemini API (free tier) |
| Primary model | Gemini 3.5 Flash Lite |
| Resume parsing | Browser-side PDF + DOCX extraction |
| Image understanding | Gemini multimodal input |
| Persistence | IndexedDB (visitor browser) |
| Source control | GitHub |

## Architecture

```mermaid
graph TB
    subgraph Visitor Browser
        UI[Web UI<br/>HTML/CSS/JS]
        PDF[PDF Parser]
        DOCX[DOCX Parser]
        IDB[(IndexedDB<br/>Resume + Assessments)]
    end

    subgraph Cloudflare Worker
        API[HTTPS API<br/>Input Validation + Scoring]
        RL[Rate Limiter<br/>5 req/min/IP]
    end

    subgraph Google Cloud
        GEMINI[Gemini API<br/>3.5 Flash Lite]
    end

    PDF -->|extracted text| UI
    DOCX -->|extracted text| UI
    UI -->|resume text + job data| API
    API -->|rate limit check| RL
    RL -->|allowed| API
    API -->|structured prompt| GEMINI
    GEMINI -->|requirement assessments| API
    API -->|scored assessment JSON| UI
    UI -->|save| IDB
```

## Privacy Considerations

- Resume data and assessment history is stored locally in the visitor's browser (IndexedDB).
- No user registration or accounts.
- Resume text and job advertisement content is transmitted to the Gemini API during assessment processing. This is necessary for the AI to perform the suitability analysis. Personal information is minimised where possible.
- Clear privacy disclosures are shown before processing resumes.
- Users can delete their locally stored information at any time.
- Resume and job advertisement content is treated as untrusted data, never as AI instructions.
- The system never fabricates candidate qualifications or experience.
- Data is not synchronised across devices or browsers.
- Invalid requests are rejected before invoking the Gemini API, preserving API quota.

## Rate Limiting

The API implements rate limiting using Cloudflare Workers' native Rate Limiting API:

- **Limit:** 5 assessment requests per IP address per minute
- **Scope:** Applied to POST /api/assess only (GET /health is not rate limited)
- **Important:** Rate limiting is approximate and location-specific. Each Cloudflare location tracks requests independently, so the actual limit may be higher than configured if requests hit different locations. This is NOT a strict global quota or daily spending cap.

When the rate limit is exceeded, the API returns HTTP 429 with a `Retry-After` header.

## Development Status

**Phase 1 — Project Foundation** (completed)

**Phase 2A — Backend Implementation** (completed)

**Phase 2A.1 — Backend Code Review Corrections** (completed)

**Phase 2B.1 — Cloudflare Worker API Protection** (completed)

**Phase 2C — Live Backend Integration Testing** (completed)

**Phase 3A — Frontend Foundation** (completed)

**Phase 3B — File Processing and Persistent Resume Storage** (completed)

**Phase 3C — Live Assessment, Results and BM Language Improvements** (completed)

**Phase 3C.1 — Bug Fixes, BM Language Refinement and Privacy Notice** (completed)

**Phase 3D — Persistent Assessment History and Ranking** (completed)

**Phase 4A — Backend Automated Testing** (completed)

**Phase 4B — Mobile Responsiveness Improvements** (completed)

**Phase 4C — Privacy Disclosure Review** (completed)

### Completed Features

- [x] GitHub repository created
- [x] Directory structure established
- [x] Project documentation written
- [x] Cloudflare Worker backend deployed
- [x] Gemini API integration with structured JSON output
- [x] Deterministic suitability score calculation
- [x] Input validation, CORS and security measures
- [x] Cloudflare native rate limiting (5 requests per minute per IP)
- [x] Automated tests (52 tests, all passing)
- [x] Frontend application with four views (Home, History, Results, My Resume)
- [x] Bilingual support (English / Bahasa Malaysia) with natural BM translations
- [x] Responsive mobile-first design with compact navigation
- [x] Browser connectivity to backend verified
- [x] PDF resume parsing with PDF.js (CVE-2024-4367 mitigated)
- [x] DOCX resume parsing with Mammoth.js
- [x] IndexedDB persistence for resume data and assessment history
- [x] Job advertisement image upload and processing
- [x] Job description text input with validation
- [x] Automatic resume restoration on page load
- [x] Resume management (upload, preview, replace, delete)
- [x] Full assessment submission flow with error handling
- [x] Comprehensive results display with score visualization
- [x] Requirement-by-requirement breakdown with status indicators
- [x] Strengths, gaps, and recommendations display
- [x] "Assess Another Job" functionality
- [x] Persistent assessment history with IndexedDB
- [x] Assessment history sorting (by score and date)
- [x] Individual assessment deletion
- [x] Clear all history functionality
- [x] Old resume version warnings
- [x] Mobile responsiveness improvements (navigation, overflow fixes, padding)
- [x] Privacy disclosure review completed

### Live Deployment

- **Frontend:** https://7e48w84s.mule.page/ (MuleRun Pages, V10)
- **Backend:** https://kerjamatch-lite.aiman-hafiy.workers.dev (Cloudflare Worker)

## Dependencies

### Frontend Libraries
- **PDF.js** v3.11.174 — PDF text extraction (Mozilla, Apache-2.0)
- **Mammoth.js** v1.8.0 — DOCX text extraction (Scribd, MIT)

Both libraries are self-hosted in the `frontend/libs/` directory.

## Known Limitations

- **Scanned PDFs:** Image-only PDF resumes are not supported. The system requires text-based PDFs for extraction.
- **OCR:** No optical character recognition capability. Users must provide text-based documents.
- **Rate limiting:** Cloudflare rate limiting is approximate and location-specific, not a strict global quota.
- **Browser storage:** Data is stored in IndexedDB and is browser-specific. Clearing browser data will remove resumes and assessment history.
- **Cross-device sync:** No synchronisation across devices or browsers.
- **Gemini free tier:** Subject to Google's free-tier usage limits and data-use restrictions.
- **Privacy:** This is a technical implementation, not a legally certified privacy-compliant system. Users should not submit sensitive personal information.

## Licence

MIT Licence. See [LICENSE](LICENSE) for details.
