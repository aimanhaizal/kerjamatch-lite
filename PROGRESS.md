# Progress

## Completed

### Phase 1 — Project Foundation
- [x] Created public GitHub repository `kerjamatch-lite`
- [x] Established directory structure: `frontend/`, `backend/`, `tests/`
- [x] Written `README.md` with project overview, architecture diagram, tech stack
- [x] Written `PROJECT_SPEC.md` preserving agreed requirements and architecture
- [x] Written `AGENTS.md` with instructions for future development agents
- [x] Written `PROGRESS.md` (this file)
- [x] Created `.gitignore` for Node.js and general project files
- [x] Added MIT `LICENSE`
- [x] Committed and pushed initial project foundation

## Pending Phases

### Phase 2 — Backend Cloudflare Worker
- [ ] Scaffold Cloudflare Worker project
- [ ] Implement assessment API endpoint
- [ ] Integrate Google Gemini API (verify model identifiers)
- [ ] Implement input validation and structured JSON responses
- [ ] Add CORS configuration for MuleRun Pages origin

### Phase 3 — Frontend Application
- [ ] Build responsive HTML/CSS/JS interface
- [ ] Implement PDF resume parsing (browser-side)
- [ ] Implement DOCX resume parsing (browser-side)
- [ ] Implement job advertisement upload (image) and text input
- [ ] Implement IndexedDB persistence layer
- [ ] Build assessment results display
- [ ] Implement bilingual support (EN / BM)
- [ ] Implement assessment history and ranking view

### Phase 4 — Integration and Testing
- [ ] End-to-end testing with fictional resumes and job ads
- [ ] Mobile responsiveness testing
- [ ] Privacy disclosure review
- [ ] Deploy to MuleRun Pages

## Unresolved Technical Questions

1. **Gemini model identifier:** Exact model ID for Gemini 3.5 Flash Lite needs verification. Alternative: Gemini 3.1 Flash Lite.
2. **Gemini free-tier limits:** Token limits, rate limits and multimodal input constraints need verification before implementation.
3. **DOCX parsing library:** Need to select a browser-compatible DOCX parsing library (e.g., mammoth.js) that does not require a build step or is available via CDN.
4. **Cloudflare Worker size limits:** Request and response size limits for the Worker need verification, especially for base64-encoded image uploads.

## Next Implementation Task

**Phase 2 — Backend Cloudflare Worker:** Scaffold the Cloudflare Worker project, implement the assessment API endpoint, and integrate the Google Gemini API.
