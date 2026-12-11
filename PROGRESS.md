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

### Phase 2C — Live Backend Integration Testing
- [x] Deployed Cloudflare Worker to production via GitHub integration
- [x] Production backend URL: https://kerjamatch-lite.aiman-hafiy.workers.dev
- [x] Test A: GET /health returns 200 with {"status":"ok"}
- [x] Test B: Text assessment returns valid structured JSON with correct suitability score (73/100, independently verified)
- [x] Test C: Image assessment successfully extracts job information from programmatically generated PNG image (score 57/100, independently verified)
- [x] Test D: Bahasa Malaysia output confirmed — explanations, recommendations and score_explanation returned in BM while enum values remain in English
- [x] Test E: Invalid input correctly returns 400 without invoking Gemini
- [x] Gemini model `gemini-3.5-flash-lite` confirmed working — all 3 inference tests succeeded
- [x] Structured output schema configuration confirmed compatible with the model
- [x] Dependency audit completed — 6 vulnerabilities (1 low, 5 high) all in development tooling only

### Phase 3A — Frontend Foundation and Browser Connectivity
- [x] Created static HTML/CSS/JS frontend with three views (Home, History, Resume)
- [x] Implemented responsive mobile-first design with teal/emerald accent colors
- [x] Implemented bilingual support (English / Bahasa Malaysia) with language toggle
- [x] Created modular JavaScript architecture (i18n, router, api, app modules)
- [x] Implemented view navigation between Home, History, and Resume
- [x] Created reusable API client for backend communication
- [x] Implemented privacy notice explaining AI processing
- [x] Deployed frontend to MuleRun Pages: https://7e48w84s.mule.page/
- [x] Verified browser connectivity to backend (GET /health returns 200)
- [x] Verified API connectivity test (POST /api/assess with invalid input returns 400)
- [x] Confirmed no CORS or CSP errors in browser console
- [x] Verified public accessibility without authentication
- [x] Tested mobile layout (375px viewport)
- [x] Tested desktop layout
- [x] Confirmed navigation between views works correctly
- [x] Confirmed language switching works correctly

### Phase 3B — File Processing and Persistent Resume Storage
- [x] Integrated PDF.js library (v3.11.174) for PDF text extraction
- [x] Integrated Mammoth.js library (v1.8.0) for DOCX text extraction
- [x] Implemented resume parser module with file validation (5 MiB limit, 30,000 char limit)
- [x] Implemented IndexedDB storage module for persistent resume data
- [x] Implemented automatic resume restoration on page load
- [x] Implemented resume management (upload, preview, replace, delete)
- [x] Implemented job advertisement text input with character count (15,000 char limit)
- [x] Implemented job advertisement image upload with preview
- [x] Implemented image processing module (resize, compress, base64 encoding)
- [x] Added image size validation (3 MiB decoded limit)
- [x] Added support for JPEG, PNG, and WebP image formats
- [x] Implemented collapsible text preview for resume content
- [x] Added status messages for processing, success, and error states
- [x] Updated all UI translations for English and Bahasa Malaysia
- [x] Removed "competition prototype" text from privacy notice
- [x] Updated footer to remove prototype reference
- [x] Created test document generator script
- [x] Generated test PDF and DOCX resumes for verification
- [x] Deployed updated frontend to MuleRun Pages (V4)
- [x] Verified all new functionality works correctly

### Phase 3C — Live Assessment, Results and BM Language Improvements
- [x] Implemented full assessment submission flow with backend API
- [x] Added loading states and duplicate submission prevention
- [x] Built comprehensive assessment results display with score visualization
- [x] Implemented requirement-by-requirement breakdown with status badges
- [x] Added strengths, gaps, and recommendations sections
- [x] Implemented mandatory requirement warnings (unmet and unverified)
- [x] Added "Assess Another Job" functionality to preserve resume
- [x] Improved Bahasa Malaysia translations for natural, conversational tone
- [x] Fixed backend BM score explanation format (removed malformed text)
- [x] Enhanced Gemini language instruction for natural BM output
- [x] Mitigated PDF.js CVE-2024-4367 by disabling isEvalSupported
- [x] Added Results view to navigation (replaced History placeholder)
- [x] Implemented comprehensive error handling (network, timeout, quota, server errors)
- [x] Added score explanation with clarification that it's not a job offer prediction
- [x] Updated all CSS for results display with responsive design
- [x] Deployed updated frontend to MuleRun Pages (V5)
- [x] Verified end-to-end assessment flow works correctly

### Phase 3C.1 — Bug Fixes, BM Language Refinement and Privacy Notice
- [x] Fixed critical image assessment bug (data URL prefix not stripped)
- [x] Enhanced error handling to display backend validation errors
- [x] Refined Bahasa Malaysia terminology (calon, jawatan, kelayakan, kemahiran, etc.)
- [x] Updated Gemini system instructions for natural Malaysian BM output
- [x] Updated privacy notice wording (EN and BM)
- [x] Verified image assessment works correctly with live backend
- [x] Verified text-based assessment still works correctly
- [x] All 45 backend tests passing

### Phase 3D — Persistent Assessment History and Ranking
- [x] Upgraded IndexedDB schema to version 2 with assessment storage
- [x] Implemented assessment CRUD operations (save, load, delete, clear)
- [x] Added automatic assessment saving after successful submission
- [x] Implemented resume version tracking for assessments
- [x] Built history view with assessment cards
- [x] Added sorting functionality (highest score, lowest score, most recent, oldest)
- [x] Implemented null score handling (displayed after scored assessments)
- [x] Added mandatory requirement warning badges
- [x] Implemented old resume version warnings
- [x] Added view assessment functionality (no API call)
- [x] Implemented individual assessment deletion with confirmation
- [x] Added clear all history functionality with confirmation
- [x] Updated translations for history view (EN and BM)
- [x] Fixed "Preview extracted text" to "Preview Resume Content" / "Lihat Kandungan Resume"
- [x] Added comprehensive error messages for history operations
- [x] Implemented responsive CSS for history view (mobile and desktop)
- [x] Added History navigation button
- [x] Verified assessments persist across page refreshes
- [x] Verified resume remains after clearing history
- [x] Deployed updated frontend to MuleRun Pages (V7)


## Post-Phase 3D Acceptance Testing — 9 December 2026

### Manual Browser Verification

The deployed V7 frontend was independently tested by the project owner using Google Chrome.

Results:

- [x] Homepage loads without visible errors.
- [x] English/Bahasa Malaysia language switching works.
- [x] PDF resume upload works.
- [x] Resume text extraction works.
- [x] Resume preview works.
- [x] Resume replacement works.
- [x] Resume deletion works.
- [x] Text-based job assessment works.
- [x] Assessment results display correctly.
- [x] Assessment history displays saved assessments.
- [x] Multiple assessments can be stored.
- [x] Sorting by score and date works.
- [x] Saved assessments can be opened.
- [x] Assessment history persists after closing and reopening Chrome.
- [x] No Server Error observed during this test session.
- [x] No unresolved translation keys observed.

### Confirmed Minor Defect

**Resume upload timestamp displays Invalid Date immediately after upload.**

Source-code investigation identified the following cause:

- `resumeParser.js` returns `extractedAt` but does not return `timestamp`.
- `app.js` assigns the parser result directly to `state.resume`.
- The My Resume view reads `state.resume.timestamp`.
- `storage.js` independently assigns a timestamp when saving the resume to IndexedDB.
- After reloading the application, the restored database record contains a valid timestamp.

This explains why the date appears correctly after reopening the application.

**Status:** Fixed (9 December 2026).

**Resolution:** Added `result.timestamp = result.extractedAt` in `app.js` after parsing, before assigning to state. This reuses the existing timestamp rather than generating a new one.

### Intermittent Issues Under Observation

- Occasional generic Server Error during Gemini assessments was reported in earlier testing but was not reproduced during the 9 December acceptance test.
- Previous reports of missing history translations and empty assessment history were not reproduced during the latest Chrome testing.

These issues should not be treated as confirmed current defects without further reproduction.

### Acceptance Decision

Phase 3D — Persistent Assessment History and Ranking is accepted based on the latest manual browser testing.

Assessment persistence, retrieval, sorting and deletion were observed working as expected.

No further investigation or redevelopment of Phase 3D is currently required.

### Next Action

- [x] Fix the resume upload timestamp defect.
- [ ] Continue monitoring intermittent Gemini Server Error reports.
- [ ] Continue Phase 4 integration and acceptance testing.

### Phase 2B.1 — Cloudflare Worker API Protection
- [x] Implemented rate limiting using Cloudflare Workers native Rate Limiting API
- [x] Configured 5 requests per 60 seconds per IP address limit
- [x] Applied rate limiting to POST /api/assess only
- [x] GET /health endpoint remains unrate-limited
- [x] Uses CF-Connecting-IP header for client identification
- [x] Returns HTTP 429 with Retry-After header when limit exceeded
- [x] Added rate limiter binding configuration in wrangler.toml using official [[ratelimits]] syntax
- [x] Preserved all existing validations (5 MiB limit, image signature, base64, Content-Type, CORS, Gemini timeout)
- [x] Invalid requests rejected before invoking Gemini
- [x] Added 7 automated tests for rate limiting (52 total tests, all passing)
- [x] Updated backend documentation with rate limiting details and limitations
- [x] Documented that rate limiting is approximate and location-specific
- [x] Committed and pushed to GitHub
- [x] Deployed to production Cloudflare Worker (version ID: c6a7bf45-593d-466f-a3b8-13305cecf13b)
- [x] Controlled rate-limit test: 4 HTTP 400 responses followed by 2 HTTP 429 responses (confirming rate limiting active)

**Important notes:**
- Rate limiting is approximate and location-specific (each Cloudflare location tracks independently)
- This is NOT a strict global quota or daily spending cap
- Rate limiter binding uses official [[ratelimits]] syntax (corrected from initial [[unsafe.bindings]] implementation)
- Invalid requests are rejected before Gemini invocation, preserving API quota

### Phase 4A — Backend Automated Testing
- [x] Executed complete backend test suite: 52/52 tests passing
- [x] Verified all validation, CORS, error handling, and rate limiting tests
- [x] Frontend workflows explicitly recorded as NOT TESTED by automated suite (require browser execution)
- [x] No live Gemini API requests made during testing (all mocked)

### Phase 4B — Mobile Responsiveness Improvements
- [x] Removed sticky positioning from branding header (scrolls away naturally)
- [x] Made navigation bar sticky at top: 0 with box-shadow
- [x] Reduced navigation bar padding and spacing for compact layout
- [x] Reduced nav item font-size from 0.875rem to 0.75rem
- [x] Reduced nav icon size from 1.5rem to 1.25rem
- [x] Fixed long filename overflow in My Resume view (text-overflow: ellipsis, word-break)
- [x] Fixed resume action buttons overflow (flex-wrap, stacks on mobile)
- [x] Added min-width: 0 to preview header and filename for proper truncation
- [x] Added word-break: break-word to requirement descriptions, evidence, explanations
- [x] Added word-break: break-word to list items (strengths, gaps, recommendations)
- [x] Added word-break: break-word to warning list items
- [x] Added word-break: break-word to history card titles
- [x] Reduced mobile card padding and results section padding
- [x] Reduced mobile header padding and title size
- [x] Reduced mobile language button padding
- [x] Desktop layout preserved
- [x] Deployed to MuleRun Pages (V10)
- [x] Manual mobile testing completed for navigation and resume button improvements

### Phase 4C — Privacy Disclosure Review
- [x] Reviewed data-handling flow (what's sent to Gemini, what's stored locally)
- [x] Verified accuracy of existing English and Bahasa Malaysia privacy notices
- [x] Identified missing disclosures (local storage, deletion capabilities, no cross-device sync)
- [x] Provided recommended wording improvements in both languages
- [x] Confirmed no critical privacy-related implementation issues
- [x] Review completed as technical review, not legal certification


## Pending Phases

### Phase 2B — Backend Hardening (MANDATORY before public launch)
- [x] **Server-side rate limiting** — Implemented (Phase 2B.1). Note: approximate and location-specific.
- [ ] **Verify Gemini free-tier data-use restrictions** — BLOCKER before processing real personal resumes
- [ ] Verify Gemini free-tier token limits and rate limits
- [ ] Verify Cloudflare Worker request size limits for image uploads
- [x] Run `npm audit fix` to remediate development dependency vulnerabilities (does not affect production Worker runtime)

### Phase 4 — Integration and Testing
- [x] Phase 4A: Backend automated testing (52/52 tests passing, frontend workflows explicitly NOT TESTED by automated suite)
- [x] Phase 4B: Mobile responsiveness review and improvements (navigation, overflow fixes, padding adjustments)
- [x] Phase 4C: Privacy disclosure review (technical review completed, not legal certification)
- [ ] Performance optimization

## Unresolved Technical Questions

1. **Gemini free-tier limits:** Token limits, rate limits and multimodal input constraints need verification before public launch.
2. **DOCX parsing library:** Need to select a browser-compatible DOCX parsing library (e.g., mammoth.js) that does not require a build step or is available via CDN.
3. **Cloudflare Worker size limits:** Request and response size limits for the Worker need verification, especially for base64-encoded image uploads.

## Live Integration Test Results (Phase 2C)

### Production Configuration
- **Backend URL:** https://kerjamatch-lite.aiman-hafiy.workers.dev
- **GEMINI_MODEL:** gemini-3.5-flash-lite (confirmed working)
- **GEMINI_API_KEY:** Configured as encrypted secret
- **ALLOWED_ORIGINS:** Empty (temporarily for integration testing)

### Test Results Summary

| Test | Description | HTTP Status | Result |
|------|-------------|-------------|--------|
| A | Health endpoint | 200 | PASS |
| B | Text assessment (English) | 200 | PASS — Score 73/100 (verified) |
| C | Image assessment (PNG) | 200 | PASS — Score 57/100 (verified) |
| D | Bahasa Malaysia output | 200 | PASS — Score 61/100 (verified) |
| E | Invalid input rejection | 400 | PASS — Correct error returned |

### Test B — Text Assessment Details
**Candidate:** Siti Nur Amira Binti Abdullah (fictional)
**Job:** Software Engineer at Innovatech Digital Sdn Bhd

**Requirements assessed:**
1. Bachelor's degree — mandatory, meets (2 × 1.0 = 2.0)
2. 3 years experience — mandatory, partial (2 × 0.5 = 1.0)
3. JavaScript/TypeScript/React — mandatory, meets (2 × 1.0 = 2.0)
4. Node.js/RESTful API — mandatory, meets (2 × 1.0 = 2.0)
5. Cloud platforms — preferred, meets (1 × 1.0 = 1.0)
6. Cloud certification — preferred, partial (1 × 0.5 = 0.5)
7. Agile/Jira — preferred, meets (1 × 1.0 = 1.0)
8. Problem-solving/communication — mandatory, unverified (2 × 0.0 = 0.0)

**Score calculation:** 9.5 / 13 × 100 = 73.08 → **73** ✓
**Flags:** unverified_mandatory: ["Excellent problem-solving and communication skills"], partial_mandatory: ["Minimum 3 years of professional software development experience"]

### Test C — Image Assessment Details
**Candidate:** Ahmad Faizal Bin Ismail (fictional)
**Job:** Data Analyst at DataMaju Analytics Sdn Bhd (from generated PNG image)

**Gemini successfully extracted from image:**
- Job title: DATA ANALYST
- Company: DataMaju Analytics Sdn Bhd
- Location: Cyberjaya, Selangor
- Salary: RM 4,500 - RM 5,500
- All 4 requirements correctly identified

**Score calculation:** 4.0 / 7 × 100 = 57.14 → **57** ✓
**Image understanding:** CONFIRMED WORKING

### Test D — Bahasa Malaysia Details
**Candidate:** Nurul Huda Binti Mohd Razak (fictional)
**Job:** Pentadbir Sistem Junior at Syarikat GreenTech Malaysia

**Bahasa Malaysia output confirmed:**
- score_explanation: "Berdasarkan 5 keperluan(): 9 jumlah mata pemberat, 5.5 diperoleh."
- All explanations, strengths, gaps, recommendations in BM
- Enum values (mandatory, preferred, meets, partial, unverified) remain in English

**Score calculation:** 5.5 / 9 × 100 = 61.11 → **61** ✓

### Gemini Model Compatibility
- **Model:** gemini-3.5-flash-lite
- **Status:** CONFIRMED WORKING
- **Structured output schema:** Compatible
- **Multimodal input (images):** Compatible
- **Bahasa Malaysia output:** Working correctly
- **Response quality:** High — accurate extraction, appropriate requirement classification, evidence-based assessments

### Dependency Audit Findings

**Total vulnerabilities:** 6 (1 low, 5 high)

**Affected packages:**
1. **esbuild** (low) — Arbitrary file read on Windows dev server
2. **sharp** (high) — Multiple libvips/libheif/librsvg vulnerabilities
3. **undici** (high) — Multiple HTTP client vulnerabilities
4. **ws** (high) — WebSocket memory and DoS vulnerabilities

**Impact assessment:**
- **All vulnerabilities are in development tooling only** (wrangler, miniflare, esbuild, sharp, undici, ws)
- **The deployed Cloudflare Worker runtime is NOT affected** — Cloudflare Workers use the V8 isolate runtime, not Node.js
- The Worker code uses native `fetch()` provided by the Cloudflare runtime, not undici
- These packages are only used during local development with `wrangler dev` and the build process

**Remediation:**
- Run `npm audit fix` to update development dependencies
- This is safe and will not affect production Worker behavior
- No breaking changes expected for development tooling updates

## Next Implementation Task

**Phase 3C — Assessment Submission and Results Display:** Implement full assessment submission flow with backend API, loading states, results display with score visualization, and requirement breakdown.

## Phase 3B Implementation Details

### Dependencies Added
- **PDF.js** v3.11.174 — PDF text extraction (Mozilla, Apache-2.0)
- **Mammoth.js** v1.8.0 — DOCX text extraction (Scribd, MIT)
- Both libraries self-hosted in `frontend/libs/` directory

### Architecture Enhancements
- **resumeParser.js** — Handles PDF/DOCX parsing with validation
- **storage.js** — IndexedDB wrapper for persistent storage
- **imageProcessor.js** — Image processing and base64 encoding
- **app.js** — Updated with full state management and event handling

### IndexedDB Schema
- Database: `KerjaMatchLiteDB` (version 1)
- Object stores: `resumes`, `assessments` (prepared for Phase 3D)
- Resume data: `{ id, text, filename, fileType, fileSize, timestamp, extractedAt }`

### File Size Limits
- Resume files: 5 MiB max
- Extracted resume text: 30,000 characters max
- Job description text: 15,000 characters max
- Job images: 3 MiB decoded size max
- Supported image formats: JPEG, PNG, WebP

### Test Documents Generated
- `test-documents/test-resume.pdf` — Sample PDF resume (2.1 KB)
- `test-documents/test-resume.docx` — Sample DOCX resume (9.9 KB)
- `test-documents/test-job-ad.txt` — Sample job advertisement text (550 bytes)

### Deployment
- **Frontend URL:** https://7e48w84s.mule.page/
- **Version:** V4 (updated with Phase 3B features)
- **Files deployed:** 12 files (including libraries)
- **Total size:** ~2.1 MB (including PDF.js and Mammoth.js)

### Known Limitations
- Scanned PDF resumes (image-only) are not supported — text extraction only
- No OCR capability — users must provide text-based documents
- Image compression may reduce quality for very large images
- IndexedDB storage is browser-specific — no cross-device sync

## Phase 3C Implementation Details

### New Modules Created
- **resultsRenderer.js** — Renders assessment results with score visualization, requirement breakdown, strengths/gaps/recommendations
- Updated **app.js** — Added assessment submission flow, error handling, duplicate prevention, "Assess Another Job" functionality
- Updated **i18n.js** — Comprehensive Bahasa Malaysia translation improvements for natural, conversational tone

### Security Improvements
- **PDF.js CVE-2024-4367 Mitigation** — Disabled `isEvalSupported` option in PDF parsing to prevent arbitrary code execution vulnerability
- Maintained PDF.js v3.11.174 for compatibility while applying security hardening

### Backend Language Corrections
- Fixed malformed Bahasa Malaysia score explanation in `assessment.js`
- Changed from: "Berdasarkan X keperluan(): Y jumlah mata pemberat, Z diperoleh."
- Changed to: "Anda memperoleh Z daripada Y mata berdasarkan X syarat jawatan ini."
- Enhanced Gemini system instruction to request natural Malaysian Bahasa Melayu rather than literal translations

### UI/UX Enhancements
- Added Results view to navigation (replaced History placeholder)
- Implemented comprehensive results display with:
  - Prominent suitability score with color-coded visual indicator (high/medium/low)
  - Score progress bar
  - Job information section (title, company, location, salary)
  - Warning sections for unmet and unverified mandatory requirements
  - Requirement-by-requirement breakdown with status badges and color coding
  - Strengths, gaps, and recommendations sections
  - Score explanation clarifying it's not a job offer prediction
- Added "Assess Another Job" button that preserves resume while clearing job inputs
- Implemented comprehensive error handling with user-friendly messages:
  - Network errors
  - Timeout errors
  - Quota exceeded errors
  - Server errors
  - Invalid input errors

### Bahasa Malaysia Translation Improvements
All translations updated for natural, conversational Malaysian Bahasa Melayu:
- "Check Your Job Suitability" → "Adakah Kerja IniSuitable untuk Anda?"
- "Upload Image" → "Muat Naik Gambar"
- "Paste Text" → "Salin & Tampal"
- "Check Suitability" → "Semak Kesesuaian Kerja"
- "Suitability Score" → "Skor Kesesuaian"
- "Job Requirements" → "Syarat Jawatan"
- "Mandatory" → "Syarat Wajib"
- "Preferred" → "Tambahan"
- "Meets" → "Memenuhi Syarat"
- "Partial" → "Memenuhi Sebahagian"
- "Not Met" → "Tidak Memenuhi Syarat"
- "Unverified" → "Maklumat Tidak Mencukupi"
- "Strengths" → "Kekuatan"
- "Gaps" → "Kekurangan"
- "Recommendations" → "Cadangan"
- "Assessment Results" → "Hasil Penilaian"

Privacy notice updated to: "Maklumat dalam resume dan iklan kerja anda akan dihantar kepada Google Gemini untuk dianalisis menggunakan AI."

### Deployment
- **Frontend URL:** https://7e48w84s.mule.page/
- **Version:** V5 (updated with Phase 3C features)
- **Files deployed:** 13 files (including libraries and new resultsRenderer.js)
- **Total size:** ~2.1 MB (including PDF.js and Mammoth.js)

## Phase 3A Test Results

### Deployment
- **Frontend URL:** https://7e48w84s.mule.page/
- **Backend URL:** https://kerjamatch-lite.aiman-hafiy.workers.dev
- **Deployment method:** MuleRun Pages (static site)
- **Accessibility:** Public, no authentication required

### Browser Connectivity Tests
- ✓ GET /health from browser returns 200 OK
- ✓ POST /api/assess with invalid input returns 400 (expected)
- ✓ No CORS errors in browser console
- ✓ No Content Security Policy violations
- ✓ API client successfully communicates with backend

### UI Functionality Tests
- ✓ Home view displays correctly
- ✓ History view displays empty state
- ✓ Resume view displays empty state
- ✓ Navigation between views works
- ✓ Language toggle switches between English and Bahasa Malaysia
- ✓ All translations apply correctly
- ✓ Privacy notice displays correctly
- ✓ Tab switching (Upload Image / Paste Text) works
- ✓ Responsive layout at 375px (mobile)
- ✓ Responsive layout at desktop width

### Files Created
- `frontend/index.html` - Main HTML structure with three views
- `frontend/css/styles.css` - Mobile-first responsive styles
- `frontend/js/app.js` - Main application logic
- `frontend/js/api.js` - Backend API client
- `frontend/js/i18n.js` - Internationalization module
- `frontend/js/router.js` - View navigation module

### Architecture
- Modular ES6 modules with clean separation of concerns
- No external dependencies
- No build step required
- Independently deployable to any static hosting provider
