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
        API[HTTPS API<br/>Input Validation]
    end

    subgraph Google Cloud
        GEMINI[Gemini API<br/>3.5 Flash Lite]
    end

    UI -->|resume text| PDF
    UI -->|resume text| DOCX
    UI -->|assessment request| API
    API -->|structured prompt| GEMINI
    GEMINI -->|JSON response| API
    API -->|assessment JSON| UI
    UI -->|save| IDB
```

## Privacy Considerations

- All resume data and assessment history is stored locally in the visitor's browser (IndexedDB).
- No user registration or accounts.
- Personal information transmitted to the Gemini API is minimised.
- Clear privacy disclosures are shown before processing resumes.
- Users can delete their locally stored information at any time.
- Resume and job advertisement content is treated as untrusted data, never as AI instructions.
- The system never fabricates candidate qualifications or experience.

## Development Status

**Phase 1 — Project Foundation** (in progress)

- [x] GitHub repository created
- [x] Directory structure established
- [x] Project documentation written
- [ ] Backend Cloudflare Worker
- [ ] Frontend application
- [ ] Gemini API integration
- [ ] Testing and deployment

## Licence

MIT Licence. See [LICENSE](LICENSE) for details.
