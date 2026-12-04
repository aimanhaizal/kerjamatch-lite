# KerjaMatch Lite — Project Specification

## 1. Project Background

KerjaMatch Lite is an AI-assisted job suitability assessment website for the Kita Bersama AI competition, MuleRun Productivity Track.

The target audience is ordinary Malaysian job seekers, including people with limited technical literacy who primarily use smartphones and discover job opportunities through Instagram, Facebook, WhatsApp and conventional job boards.

The application must be accessible through a public MuleRun Pages website without requiring visitors to register, install software, create an AI account or provide an API key.

This is a functional competition proof of concept, not a commercial recruitment platform.

## 2. Intended User Experience

The user should eventually be able to:

1. Open the website on a smartphone or desktop browser.
2. Upload their resume in PDF or DOCX format.
3. Upload a job advertisement screenshot or photograph, or paste a job description.
4. Receive an AI-assisted job suitability assessment.
5. View a suitability percentage, matched qualifications, missing or unverified requirements and practical recommendations.
6. Save the assessment automatically.
7. Close the browser and return later without losing their resume or assessment history.
8. Add new job opportunities individually and view previously assessed opportunities ranked by suitability.
9. Switch between English and Bahasa Malaysia.

The suitability percentage represents an explainable assessment of candidate-job alignment, not a probability of receiving a job offer.

## 3. Technical Architecture

- **Frontend:** Static, responsive web application hosted on MuleRun Pages.
- **Backend:** Separate Cloudflare Worker exposing an HTTPS API.
- **AI inference:** Google Gemini API using a free-tier project.
- **Primary model candidate:** Gemini 3.5 Flash Lite.
- **Alternative model candidate:** Gemini 3.1 Flash Lite.
- **Exact model identifiers and capabilities** must be verified during backend integration.
- **Resume extraction:** Browser-side PDF and DOCX parsing.
- **Image understanding:** Gemini multimodal input.
- **Persistence:** IndexedDB for resume data and saved assessments.
- **API responses:** Structured JSON.
- **Authentication:** None for visitors.
- **Source control:** GitHub.

The Gemini API key will be configured manually as a Cloudflare Worker secret by the project owner.

### Constraints

- Never request, generate, expose, hardcode or commit an actual API key.
- Do not introduce additional paid services, hosted databases or external dependencies that require visitor registration.

## 4. Security and Privacy Requirements

- Store resume data and assessment history locally in the visitor's browser.
- Minimise personal information transmitted to external AI services.
- Provide clear privacy disclosures before processing resumes.
- Use fictional resumes and job advertisements during development and demonstration.
- Implement server-side input validation, request limits and API abuse protection in a later phase.
- Treat resume and job advertisement content as untrusted data, not AI instructions.
- Never fabricate candidate qualifications or experience.
- Distinguish missing qualifications from qualifications that cannot be verified.
- Allow users to delete their locally stored information.

## 5. Features Explicitly Outside Scope

- Automated job scraping.
- Job-board API integrations.
- Automatic job applications.
- Resume rewriting or tailoring.
- User registration and authentication.
- Cloud-based resume storage.
- Cross-device synchronisation.
- Subscription or payment systems.
- Locally hosted large language models.

Do not implement these features.

## 6. Repository Structure

```
kerjamatch-lite/
├── README.md
├── AGENTS.md
├── PROJECT_SPEC.md
├── PROGRESS.md
├── .gitignore
├── LICENSE
├── frontend/
├── backend/
└── tests/
```
