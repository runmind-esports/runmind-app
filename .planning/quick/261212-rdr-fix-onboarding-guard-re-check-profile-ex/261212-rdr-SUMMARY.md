---
phase: 261212-rdr-fix-onboarding-guard-re-check-profile-ex
plan: 01
subsystem: auth
tags: [react, nextjs, onboarding, jwt, redirect-guard]

# Dependency graph
requires: []
provides:
  - "onboardingApi.hasProfile() service method (true on 200, false on 404, rethrow otherwise)"
  - "Durable onboarding-profile guard in Chat.tsx re-evaluated on every authenticated /chat load"
affects: [chat, onboarding]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Re-checking server state on every mount of a guarded route, not just once at OAuth callback time"
    - "Fail-open error handling for non-critical guard checks (log + treat as pass) to avoid false-positive lockouts"

key-files:
  created: []
  modified:
    - src/features/onboarding/services/onboardingApi.ts
    - src/features/chat/components/Chat.tsx

key-decisions:
  - "onboardingApi.hasProfile() infers onboarding completion purely from GET /api/v1/training/profile row existence (200 vs 404), matching the backend's lack of a dedicated completion flag"
  - "Chat.tsx owns the re-checked guard (it already owns the /chat auth guard per CLAUDE.md), rather than adding a new wrapper component or route middleware"
  - "Catch handler logs via console.error before failing open, matching codebase convention (CLAUDE.md Error Handling: console.error with descriptive prefix)"

patterns-established:
  - "Route-level profile-existence guards should re-run on every mount via useEffect, not rely on a one-time check done elsewhere (e.g. OAuth callback)"

requirements-completed: [RDR-ONBOARDING-GUARD]

# Metrics
duration: 8min
completed: 2026-12-12
---

# Quick Task 261212-rdr: Fix Onboarding Guard Summary

**Added `onboardingApi.hasProfile()` and a re-checked onboarding guard in `Chat.tsx` so a user whose `runner_profiles` row was deleted (reset) is redirected from `/chat` to `/onboarding` instead of being stuck on a broken chat screen.**

## Performance

- **Duration:** 8 min
- **Started:** 2026-12-12T22:41:00Z
- **Completed:** 2026-12-12T22:49:13Z
- **Tasks:** 1
- **Files modified:** 2

## Accomplishments
- `onboardingApi.hasProfile()` resolves `true` on `GET /api/v1/training/profile` 200, `false` on 404, and rethrows on any other error (network failure, 5xx) so the caller can distinguish "needs onboarding" from "transient failure".
- `Chat.tsx` now re-checks profile existence on every authenticated chat load (not just once at the OAuth callback), redirecting to `/onboarding` when the check confirms the profile is gone.
- A transient/network error during the check fails open (logged via `console.error`, then treated as `hasProfile = true`) so a backend blip never locks out a legitimate user.
- Loading skeleton now stays visible until both the auth check and the profile check resolve, preventing a flash of the broken chat UI for users who will be redirected.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add onboardingApi.hasProfile() and wire a re-checked onboarding guard into Chat.tsx** - `36aca63` (fix)

**Plan metadata:** (handled by orchestrator's docs commit, not included here per constraints)

## Files Created/Modified
- `src/features/onboarding/services/onboardingApi.ts` - Added `hasProfile(): Promise<boolean>` method to the `onboardingApi` object
- `src/features/chat/components/Chat.tsx` - Added `hasProfile` state, a re-checking `useEffect` calling `onboardingApi.hasProfile()`, a redirect `useEffect` triggering on confirmed `false`, and extended the loading-skeleton condition to include `hasProfile === null || hasProfile === false`

## Decisions Made
- None beyond what the plan specified — this was a pre-diagnosed, pre-verified bug fix executed exactly as written.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing critical functionality] Added error logging in the fail-open catch handler**
- **Found during:** Task 1 (pointed out by plan-checker before execution, applied as part of Task 1 per orchestrator's note)
- **Issue:** The plan's `.catch(() => { if (!cancelled) setHasProfile(true) })` silently swallowed the rethrown error with no logging, inconsistent with this codebase's documented convention (CLAUDE.md Error Handling: `console.error` with a descriptive prefix for all caught exceptions, e.g. `'Error fetching conversations:'`, `'Error sending message:'`).
- **Fix:** Added `console.error('Error checking onboarding profile:', error)` as the first line inside the catch callback, before `if (!cancelled) setHasProfile(true)`.
- **Files modified:** `src/features/chat/components/Chat.tsx`
- **Verification:** `npm run lint` and `npm run build` pass with zero new errors; grep checks for the guard structure all pass.
- **Committed in:** `36aca63` (part of Task 1 commit)

---

**Total deviations:** 1 auto-fixed (1 missing critical functionality — logging convention compliance)
**Impact on plan:** Minor addition fully aligned with plan intent and explicit orchestrator instruction. No scope creep — no other lines touched beyond what the plan specified.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Fix is self-contained to `Chat.tsx` and `onboardingApi.ts`; no other surfaces touched.
- Manual/functional verification (per plan's `<verification>` step 3) is a post-deploy check: log in as a user with an existing profile (`/chat` loads normally), then delete that user's `runner_profiles` row server-side and reload `/chat` (expect redirect to `/onboarding`). This was not performed in this session since it requires a live backend + DB access; flagging for operator verification post-deploy.

---
*Quick task: 261212-rdr*
*Completed: 2026-12-12*

## Self-Check: PASSED

- FOUND: src/features/onboarding/services/onboardingApi.ts
- FOUND: src/features/chat/components/Chat.tsx
- FOUND: commit 36aca63
