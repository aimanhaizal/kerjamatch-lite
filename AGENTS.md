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

## Architecture Reminders

- Frontend: static HTML/CSS/JS on MuleRun Pages.
- Backend: Cloudflare Worker (HTTPS API).
- AI: Google Gemini API (free tier). API key stored as Worker secret.
- Persistence: IndexedDB in the visitor's browser only.
- No user accounts, no cloud storage, no cross-device sync.
