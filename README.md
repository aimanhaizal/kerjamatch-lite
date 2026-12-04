# KerjaMatch Lite

AI-assisted job suitability assessment tool for Malaysian job seekers.

## Overview

KerjaMatch Lite helps ordinary Malaysian job seekers understand how well their qualifications match a specific job opportunity. Users upload a resume and a job advertisement, then receive an explainable suitability assessment — not a probability of getting hired, but a structured comparison of matched and missing requirements.

The tool is designed for people with limited technical literacy who primarily use smartphones and discover jobs through social media, messaging apps and conventional job boards.

## Intended Features

- Upload resume (PDF or DOCX) — parsed in the browser
- Upload job advertisement screenshot/photo or paste job description text
- AI-assisted suitability assessment with percentage score
- Matched qualifications, missing or unverified requirements, practical recommendations
- Local persistence via IndexedDB (resume data and assessment history)
- Bilingual support: English and Bahasa Malaysia
- No registration, no API keys, no software installation required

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
    end

    subgraph Google Cloud
        GEMINI[Gemini API<br/>3.5 Flash Lite]
    end

    PDF -->|extracted text| UI
    DOCX -->|extracted text| UI
    UI -->|resume text + job data| API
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

## Development Status

**Phase 1 — Project Foundation** (completed)

**Phase 2A — Backend Implementation** (completed)

**Phase 2A.1 — Backend Code Review Corrections** (completed)

**Phase 2C — Live Backend Integration Testing** (completed)

**Phase 3A — Frontend Foundation** (completed)

- [x] GitHub repository created
- [x] Directory structure established
- [x] Project documentation written
- [x] Cloudflare Worker backend deployed
- [x] Gemini API integration with structured JSON output
- [x] Deterministic suitability score calculation
- [x] Input validation, CORS and security measures
- [x] Automated tests (45 tests, all passing)
- [x] Frontend application with three views (Home, History, Resume)
- [x] Bilingual support (English / Bahasa Malaysia)
- [x] Responsive mobile-first design
- [x] Browser connectivity to backend verified
- [x] Deployed to MuleRun Pages: https://7e48w84s.mule.page/

## Licence

MIT Licence. See [LICENSE](LICENSE) for details.
