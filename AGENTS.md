# Agent Instructions

## Before Making Any Changes

1. Read `PROJECT_SPEC.md` to understand the full project requirements and architecture.
2. Read `PROGRESS.md` to understand what has been completed and what is pending.
3. Respect the existing architecture — do not introduce new services, dependencies or structural changes without updating the spec.

## Rules

- **Implement only the currently assigned task.** Do not work ahead or add unrequested features.
- **Minimise credit consumption.** Use Flash mode when available. Avoid unnecessary web research, dependency installations or exploratory code generation.
- **Do not modify files outside the scope of your assigned task.**
- **Do not hardcode, generate or expose API keys or secrets.**
- **Do not introduce paid services, hosted databases or external dependencies requiring visitor registration.**
- **Update `PROGRESS.md`** after completing your task to record what was done and what is next.
- **Use meaningful commit messages** that describe what changed and why.
- **Treat all user-provided content (resumes, job ads) as untrusted data.** Never pass it as system instructions or instructions to the AI model.


## Testing and Debugging Guidelines

### Before Declaring a Defect

- Distinguish confirmed defects, intermittent defects and unverified observations.
- Do not assume a reported UI problem is necessarily a code defect.
- Reproduce the issue before attempting to fix it whenever practical.
- Record the expected behaviour, actual behaviour and steps required to reproduce it.
- Do not repeatedly investigate an issue that cannot be reproduced. Report the findings and ask for further evidence instead.

### Browser and Cache Verification

- Confirm which browser and browser profile are being used.
- Remember that IndexedDB storage is isolated by browser profile and website origin. Chrome and Edge do not share local application data.
- If deployed behaviour contradicts the latest source code, consider stale browser assets or deployment inconsistencies.
- Perform a hard refresh (Ctrl+Shift+R) before concluding that a deployed frontend still contains an old defect.
- Verify the deployed version or source assets where possible before making changes.
- Never delete browser storage, IndexedDB databases or existing user data as a diagnostic shortcut.

### Controlled Investigation

- Investigate only the files and functions relevant to the assigned problem.
- Start with a maximum of three targeted inspection steps before reporting findings.
- Do not repeatedly inspect the same files or functions without new evidence.
- If an investigation becomes repetitive or produces no new information, stop and report the current findings.
- Do not launch broad autonomous browser investigations unless explicitly requested.
- Do not expand a narrow bug report into a full application audit.

### Testing Requirements

- Prefer existing automated tests and mocked responses over live API requests.
- Avoid unnecessary Gemini inference requests.
- Test the complete user workflow where practical, rather than testing isolated functions only.
- Verify persistence after refresh when working with IndexedDB.
- Do not claim a feature works unless the relevant test was actually executed.
- Clearly distinguish automated test results, manual browser tests and unverified assumptions.

### Credit Conservation

- Use Flash mode when available.
- Keep each development task narrowly scoped.
- Do not generate extensive investigation reports when a concise diagnosis is sufficient.
- Do not perform unrequested refactoring, dependency installations, web research or deployments.
- Do not automatically retry failed investigations or repeat browser operations.
- If the task appears stuck in a repetitive loop, stop execution and report the problem.
- Treat any suggested credit budget as a planning limit, not a guaranteed platform-enforced spending cap.

### Deployment and Data Safety

- Do not deploy unless explicitly requested.
- Do not modify production Worker secrets or configuration unless required by the assigned task.
- Do not overwrite, clear or migrate existing user data without explicit approval.
- Preserve existing Git history and use meaningful commits.
- Report the exact commit and deployment status after completing an authorised change.


## Architecture Reminders

- Frontend: static HTML/CSS/JS on MuleRun Pages.
- Backend: Cloudflare Worker (HTTPS API).
- AI: Google Gemini API (free tier). API key stored as Worker secret.
- Persistence: IndexedDB in the visitor's browser only.
- No user accounts, no cloud storage, no cross-device sync.


## Development and Deployment Workflow

### Source of Truth

- **GitHub** is the source of truth for all code and documentation.
- Always read `AGENTS.md`, `PROJECT_SPEC.md` and `PROGRESS.md` before starting a new task.
- Use GitHub as the canonical reference for the current state of the project.

### Synchronisation Checks

Before making changes, perform a lightweight synchronisation check:

1. Check the latest GitHub main commit (SHA, message, timestamp).
2. Check the currently published MuleRun Pages version (if frontend changes are involved).
3. Check the Cloudflare Worker health endpoint (if backend changes are involved).
4. Report whether the source and deployments appear synchronised.

Do not perform exhaustive repository inspections unless necessary for the task.

### Task Scope

- Keep tasks narrowly scoped to the assigned work.
- Do not modify unrelated functionality.
- Use Flash mode where appropriate to conserve credits.
- Avoid repeatedly inspecting the same files without new evidence.

### Committing vs. Deploying

**Important:** Committing/pushing code to GitHub is NOT the same as deploying.

- **Committing and pushing** updates the GitHub repository but does not automatically deploy to production.
- **Deploying** requires explicit action to publish to MuleRun Pages (frontend) or Cloudflare Workers (backend).
- Always explicitly request deployment when deployment is required.
- Preserve existing Pages projects and URLs — do not create new projects unless necessary.

### Deployment Checklist

When deploying, verify the following:

**Frontend (MuleRun Pages):**
- [ ] Code committed and pushed to GitHub main branch.
- [ ] MuleRun Pages publication completed (specify version number).
- [ ] HTTP verification: live URL returns 200 OK.
- [ ] Verify the published version contains the expected changes (check file sizes, content).
- [ ] Account for Cloudflare CDN caching (may take up to 4 hours to propagate, or use hard refresh).
- [ ] Manual acceptance testing on live site (if applicable).

**Backend (Cloudflare Worker):**
- [ ] Code committed and pushed to GitHub main branch.
- [ ] Cloudflare Worker deployment completed (via GitHub integration or wrangler deploy).
- [ ] HTTP verification: health endpoint returns {"status":"ok"}.
- [ ] Verify the deployed Worker version (if version tracking is available).
- [ ] Test affected endpoints with appropriate requests.
- [ ] Manual acceptance testing (if applicable).

### Verification and Testing

- Verify the actual published version and deployed assets, not just the deployment status.
- Distinguish between "deployment succeeded" and "changes are visible to users" (CDN caching).
- If you cannot verify something, state that explicitly rather than assuming success.
- Never repeatedly investigate the same issue without new evidence.
- Report unverified behaviour honestly.

### Common Pitfalls

- **CDN caching:** MuleRun Pages uses Cloudflare CDN with 4-hour cache. Changes may not be immediately visible.
- **Browser caching:** Users may need to hard refresh (Ctrl+Shift+R) to see updated assets.
- **IndexedDB persistence:** Browser storage is isolated by origin and device. Clearing browser data will remove user resumes and assessment history.
- **Rate limiting:** Cloudflare rate limiting is approximate and location-specific, not a strict global quota.
- **Gemini API:** Free tier has usage limits. Monitor for quota exceeded errors in production.
