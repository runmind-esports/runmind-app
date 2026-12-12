---
phase: 261212-rdr-fix-onboarding-guard-re-check-profile-ex
verified: 2026-12-12T00:00:00Z
status: human_needed
score: 3/3 must-haves verified (code-level)
overrides_applied: 0
human_verification:
  - test: "Log in as a user with an existing runner_profiles row, load /chat"
    expected: "/chat loads normally with no extra flash, no redirect loop, and no redirect to /onboarding"
    why_human: "Requires a live backend + real JWT session; cannot be exercised via static code grep"
  - test: "Delete that same user's runner_profiles row server-side (DB), then reload /chat with the still-valid JWT"
    expected: "User is redirected to /onboarding instead of being stuck on a broken /chat screen"
    why_human: "Requires live backend + DB mutation to reproduce the exact production bug scenario; this is the core regression this fix targets and was explicitly not exercised by the executor (flagged in SUMMARY.md 'Next Phase Readiness')"
  - test: "Simulate a transient/network error on GET /api/v1/training/profile (e.g. backend 500 or network drop) while a legitimate user with a valid profile loads /chat"
    expected: "User is NOT redirected to /onboarding (fail-open); console.error logs the error; chat loads normally once the retry/next load succeeds"
    why_human: "Requires inducing a real network/5xx condition; cannot be verified via static analysis alone"
---

# Quick Task 261212-rdr: Fix Onboarding Guard Re-check Profile Existence — Verification Report

**Task Goal:** Fix a real production bug where a user whose `runner_profiles` row was deleted (reset) while still holding a valid JWT gets stuck in `/chat` instead of `/onboarding`, by adding a durable guard to `Chat.tsx` that re-checks profile existence on every authenticated load via a new `onboardingApi.hasProfile()` method.

**Verified:** 2026-12-12
**Status:** human_needed
**Re-verification:** No — initial verification

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | A logged-in user whose `runner_profiles` row was deleted is redirected from `/chat` to `/onboarding` | ✓ VERIFIED (code-level) | `Chat.tsx:56-60` — dedicated `useEffect` fires `router.push('/onboarding')` exactly when `hasProfile === false`, which is only set via the resolved (non-caught) branch of `onboardingApi.hasProfile()` returning `false` (i.e. confirmed 404). Functional/live reproduction not performed — see human verification. |
| 2 | A logged-in user with a valid profile loads `/chat` normally with no extra flash or redirect loop | ✓ VERIFIED (code-level) | Loading-skeleton gate at `Chat.tsx:124` covers `authLoading || !isAuthenticated || hasProfile === null || hasProfile === false`, so the real chat UI never renders until `hasProfile` resolves to `true`. No circular dependency: the profile-check effect depends only on `[authLoading, isAuthenticated]`, not on `hasProfile`, so it does not re-trigger itself; the redirect effect depends on `[hasProfile, router]` and only acts on `false`. |
| 3 | A transient/network error during the profile check does NOT bounce the user into onboarding (fail-open) | ✓ VERIFIED (code-level) | `onboardingApi.hasProfile()` (`onboardingApi.ts:34-45`) only returns `false` on a confirmed `err.response.status === 404`; any other error (network failure, 5xx, timeout) is rethrown. `Chat.tsx:43-49` catches that rethrown error, logs via `console.error('Error checking onboarding profile:', error)`, then sets `hasProfile = true` (fail open) rather than `false`. |

**Score:** 3/3 truths verified at the code level. Live/functional reproduction of truth #1 (the actual DB-deletion scenario) was explicitly deferred by the executor and is the primary target of this fix — flagged for human verification below.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/features/onboarding/services/onboardingApi.ts` | `hasProfile(): Promise<boolean>` — true on 200, false on 404, rethrow otherwise | ✓ VERIFIED | Lines 34-45. Uses real `runmidApiClient.get('/api/v1/training/profile')` (no stub/hardcoded return). Correct 404-vs-other branching confirmed by reading the `catch` block: narrows `error` to `{ response?: { status?: number } }`, checks `=== 404` before returning `false`, `throw error` otherwise (rethrow preserves original error for the caller/logger). |
| `src/features/chat/components/Chat.tsx` | Durable onboarding-profile guard re-evaluated on every authenticated chat load | ✓ VERIFIED | Imports `onboardingApi` (line 10), calls `onboardingApi.hasProfile()` inside a `useEffect` gated on `[authLoading, isAuthenticated]` (lines 34-53) — re-runs any time auth state settles, not a one-time check. `cancelled` flag present and correctly guards both the `.then` and `.catch` branches, with cleanup returning `cancelled = true` to prevent stale-closure state updates on unmount/re-run. |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|----|--------|---------|
| `Chat.tsx` | `onboardingApi.ts` | `import { onboardingApi } from '@/features/onboarding/services/onboardingApi'` | ✓ WIRED | Line 10, exact match. |
| `Chat.tsx` | `onboardingApi.hasProfile()` call | `onboardingApi.hasProfile()` | ✓ WIRED | Line 39, called once, result flows into `setHasProfile` (then-branch) or fail-open `setHasProfile(true)` (catch-branch) — not orphaned, not ignored. |
| `Chat.tsx` | `/onboarding` redirect | `router.push('/onboarding')` gated on `hasProfile === false` | ✓ WIRED | Line 57-58: `if (hasProfile === false) { router.push('/onboarding') }` — redirect-only-on-false confirmed (no redirect on `null` or `true`). |
| `/onboarding` route | Next.js App Router | `src/app/onboarding/page.tsx` | ✓ VERIFIED | Route exists; redirect target is a real, routable page, not a dead link. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|---------------------|--------|
| `onboardingApi.hasProfile()` | HTTP response status | Live `GET /api/v1/training/profile` via `runmidApiClient` (JWT-injected axios instance, same client used elsewhere in the app) | Yes — real network call, no hardcoded/static return | ✓ FLOWING |
| `Chat.tsx` `hasProfile` state | Set from `hasProfile()` resolution | Effect `.then`/`.catch` | Yes — state is driven by the real API response branch, not a constant | ✓ FLOWING |

### Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| `npm run build` completes with zero new errors on merged HEAD | `npm run build` | `✓ Compiled successfully`, 17/17 static pages generated, only pre-existing unrelated `<img>`/`next/image` warnings (in files not touched by this fix) | ✓ PASS |
| `npm run lint` completes with zero new errors | `npm run lint` | Same pre-existing `<img>` warnings only, no errors, no new warnings in `Chat.tsx` or `onboardingApi.ts` | ✓ PASS |
| Guard structural grep checks (plan's own `<verify><automated>` conditions) | `grep -c "hasProfile: async" onboardingApi.ts` → 1; `grep -c "onboardingApi.hasProfile(" Chat.tsx` → 1; `grep -c "hasProfile === null \|\| hasProfile === false" Chat.tsx` → 1 | All three counts exactly 1 as required | ✓ PASS |
| End-to-end functional reproduction of the actual bug (deleted DB row + valid JWT → redirect) | N/A — requires live backend + DB write | Not run (no local backend/DB access in this environment; also explicitly flagged by executor as not performed) | ? SKIP → routed to human verification |

### Anti-Patterns Found

None. No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` markers in either modified file. No hardcoded empty returns, no stub handlers, no `console.log`-only implementations. The `console.error` call is a deliberate, codebase-convention-aligned addition (documented in CLAUDE.md Error Handling conventions), not a stub marker.

### Commit Verification

Commit `36aca63` confirmed present in current `HEAD` history (`git log --oneline`), diff scoped to exactly the two declared files (`src/features/chat/components/Chat.tsx`, `src/features/onboarding/services/onboardingApi.ts`), 56 lines added/changed as expected — no unrelated files touched (OAuth callback pages and login page were untouched by this commit, confirmed via `git show 36aca63 --stat`).

### Human Verification Required

### 1. Happy path — user with existing profile

**Test:** Log in as a user with a valid, existing `runner_profiles` row; load `/chat`.
**Expected:** `/chat` loads normally, no redirect, no visible flash of a broken/empty chat screen before settling.
**Why human:** Requires a live backend session and real JWT; cannot be exercised via static code reading.

### 2. Core bug reproduction — deleted profile row

**Test:** With that same user still logged in (valid JWT in localStorage), delete their `runner_profiles` row directly in the database, then reload `/chat`.
**Expected:** User is redirected to `/onboarding` instead of being stuck on the broken `/chat` screen (this is the exact production bug this fix targets).
**Why human:** Requires live backend + DB mutation access to reproduce the precise failure condition. This is the single most important check for this fix and was explicitly not performed by the executor (see SUMMARY.md "Next Phase Readiness" section, which flags it as a pending post-deploy manual check).

### 3. Fail-open on transient error

**Test:** Induce a transient failure on `GET /api/v1/training/profile` (network drop or backend 5xx) for a user who does have a valid profile, then load `/chat`.
**Expected:** User is NOT redirected to `/onboarding`; `console.error` logs the error; the user is not permanently locked out.
**Why human:** Requires inducing a real network/server error condition, not verifiable from source alone.

### Gaps Summary

No code-level gaps. All three must-have truths, both required artifacts, and all key links are structurally correct, substantive (real network calls, no stubs), and correctly wired (effect ordering, cancelled-flag cleanup, redirect-only-on-false, loading gate covering every unsettled state). `npm run build` and `npm run lint` both pass cleanly on the merged `HEAD` with zero new errors or warnings attributable to this change.

The only open item is functional/live verification of the actual bug scenario (deleted DB row + valid JWT), which the executor explicitly flagged as not performed in this session (requires a live backend and DB access unavailable to the automated agent). Per the escalation-gate pattern, this routes to `human_needed` rather than `passed` — the code is correct by inspection, but the production bug this fix addresses has not yet been reproduced-and-resolved end-to-end against a live system.

---

*Verified: 2026-12-12*
*Verifier: Claude (gsd-verifier)*
</content>
