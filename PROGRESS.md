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

### Phase 2A.1 — Backend Code Review Corrections
- [x] Enforced CORS on actual POST requests, not just OPTIONS preflight
- [x] Added `Vary: Origin` header for origin-specific responses
- [x] Documented that CORS is not authentication or API abuse protection
- [x] Changed Gemini API key from URL query parameter to `x-goog-api-key` header
- [x] Moved trusted assessment instructions to `systemInstruction` field
- [x] Added explicit instruction to ignore embedded instructions in resumes/job ads
- [x] Added structured output schema configuration with field types and enums
- [x] Added configurable request timeout (`GEMINI_TIMEOUT_MS`, default 30s)
- [x] Added handling for multiple response text parts, thought parts, blocked/incomplete responses
- [x] Required explicit `GEMINI_MODEL` configuration (no silent fallback)
- [x] Implemented strict server-side validation of Gemini assessment responses
- [x] Added Content-Type validation for assessment requests
- [x] Added maximum request body size enforcement (5 MiB) with streaming
- [x] Added proper base64 padding validation
- [x] Added image file signature verification (JPEG, PNG, WebP magic bytes)
- [x] Added validation for incorrectly typed optional input fields
- [x] Added `partial_mandatory` response field for partially met mandatory requirements
- [x] Localised `score_explanation` for English and Bahasa Malaysia
- [x] Generated `backend/package-lock.json`
- [x] Updated backend API documentation with new fields and error codes
- [x] Corrected scoring examples in documentation
- [x] Recorded rate limiting and abuse protection as mandatory blockers
- [x] Recorded Gemini free-tier data-use verification as prerequisite
- [x] Added 19 new tests (45 total across 16 suites, all passing)

## Pending Phases

### Phase 2B — Backend Hardening (MANDATORY before public launch)
- [ ] **Server-side rate limiting and API abuse protection** — BLOCKER for public deployment
- [ ] **Verify Gemini free-tier data-use restrictions** — BLOCKER before processing real personal resumes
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
