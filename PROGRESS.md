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

### Phase 2A — Backend Implementation
- [x] Scaffolded Cloudflare Worker project (`backend/package.json`, `wrangler.toml`)
- [x] Implemented `GET /health` endpoint
- [x] Implemented `POST /api/assess` endpoint with resume + job input
- [x] Integrated Google Gemini API with structured JSON output
- [x] Supported text and inline image inputs for job advertisements
- [x] Supported language preference (English / Bahasa Malaysia)
- [x] Implemented deterministic weighted suitability score calculation
- [x] Implemented input validation (size limits, MIME types, base64, required fields)
- [x] Implemented configurable CORS with `ALLOWED_ORIGINS`
- [x] Handled OPTIONS preflight requests
- [x] Added `.dev.vars.example` for local secret configuration
- [x] Wrote backend setup and deployment documentation (`backend/README.md`)
- [x] Created automated tests (26 tests across 12 suites, all passing)
- [x] Updated root `.gitignore` to exclude `.dev.vars`
- [x] Corrected Mermaid architecture diagram in `README.md`
- [x] Clarified privacy disclosures regarding Gemini data transmission

## Pending Phases

### Phase 2B — Backend Hardening (before public launch)
- [ ] Server-side rate limiting and API abuse protection
- [ ] Verify exact Gemini model identifier through live testing
- [ ] Verify Gemini free-tier token limits and rate limits
- [ ] Verify Cloudflare Worker request size limits for image uploads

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

1. **Gemini model identifier:** Exact model ID for Gemini 3.5 Flash Lite needs live verification. The placeholder `gemini-3.5-flash-lite` is configured in `wrangler.toml` and must be confirmed before deployment.
2. **Gemini free-tier limits:** Token limits, rate limits and multimodal input constraints need verification before public launch.
3. **DOCX parsing library:** Need to select a browser-compatible DOCX parsing library (e.g., mammoth.js) that does not require a build step or is available via CDN.
4. **Cloudflare Worker size limits:** Request and response size limits for the Worker need verification, especially for base64-encoded image uploads.

## Next Implementation Task

**Phase 3 — Frontend Application:** Build the responsive frontend interface with resume parsing, job input, assessment display and IndexedDB persistence.
