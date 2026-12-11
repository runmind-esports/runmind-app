---
phase: quick-261211-lc6
plan: 01
subsystem: ui
tags: [feature-flag, nextjs, react, tailwind, landing-page, auth]

# Dependency graph
requires: []
provides:
  - Single boolean feature flag (GOOGLE_INTEGRATION_ENABLED) gating Google login button and Google Health settings card
  - Landing page copy with zero Google/Google Health mentions outside the untouched Suporte footer comment
affects: [login-page, settings-integrations, landing-page]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Single-file boolean feature flag module (src/shared/config/featureFlags.ts) for one-line UI toggles without removing backend/feature code"
    - "JSX conditional gating (flag && <>...</>) around interactive elements while keeping hooks unconditional per React rules of hooks"

key-files:
  created:
    - src/shared/config/featureFlags.ts
  modified:
    - "src/app/(auth)/login/page.tsx"
    - src/features/settings/components/IntegrationsSection.tsx
    - src/app/page.tsx

key-decisions:
  - "Used a single shared boolean flag (GOOGLE_INTEGRATION_ENABLED) for both the login button and settings card, per plan spec, rather than separate flags per surface"
  - "Landing page marketing copy edited as plain text (no flag-gating) since git history is the revert path for that content, per plan spec"
  - "Rewrote Ana Ribeiro testimonial to reference Strava data instead of Google Health/HRV/sleep, keeping persona, achievement, and tone intact"
  - "Replaced two-column integrations grid with a single max-w-md container now that only the Strava card remains, avoiding a broken half-filled grid"

patterns-established:
  - "Pattern: src/shared/config/featureFlags.ts as the canonical location for build-time UI feature flags"

requirements-completed: ["QUICK-261211-lc6"]

# Metrics
duration: ~6min
completed: 2026-12-11
---

# Quick Task 261211-lc6: Temporarily Hide Google Authentication and Google Health Integration Summary

**Single boolean feature flag (`GOOGLE_INTEGRATION_ENABLED = false`) gates the Google login button and Google Health settings card; landing page copy fully de-Googled with Strava as the sole visible integration.**

## Performance

- **Duration:** ~6 min
- **Tasks:** 2 completed
- **Files modified:** 4 (1 created, 3 modified)

## Accomplishments
- Created `src/shared/config/featureFlags.ts` exporting `GOOGLE_INTEGRATION_ENABLED = false` as a one-line revert switch
- Login page (`/login`) now renders only the Strava social login button; Google button + divider are gated behind the flag and removed from the DOM when disabled
- Settings `IntegrationsSection` renders only the Strava `IntegrationCard`; Google Health card is gated behind the flag; `useGoogleHealth()` hook call remains unconditional (React rules of hooks)
- Landing page (`src/app/page.tsx`) copy pass removed every Google/Google Health mention from the ticker, hero, how-it-works, integrations section, all 4 pricing cards, the Ana Ribeiro testimonial, CTA banner, and footer badges
- Backend Google OAuth routes, `src/app/auth/google/callback/page.tsx`, and `src/features/google-health/**` were not touched (confirmed via `git diff <base> HEAD --stat`, which shows only the 4 planned files changed)

## Task Commits

Each task was committed atomically:

1. **Task 1: Add feature flag and gate Google login button plus Google Health settings card** - `a3c1e8e` (feat)
2. **Task 2: Remove Google and Google Health mentions from landing page copy** - `956aaf4` (feat)

**Plan metadata:** pending (docs: complete plan — committed separately by orchestrator)

## Files Created/Modified
- `src/shared/config/featureFlags.ts` - New feature flag module, exports `GOOGLE_INTEGRATION_ENABLED = false`
- `src/app/(auth)/login/page.tsx` - Gated Google `SocialLoginButton` + `LoginDivider` behind the flag; Strava button always renders; description copy no longer mentions Google
- `src/features/settings/components/IntegrationsSection.tsx` - Gated Google Health `IntegrationCard` behind the flag; `useGoogleHealth()` hook call stays unconditional; Strava card always renders
- `src/app/page.tsx` - Removed Google/Google Health copy from ticker, hero, how-it-works, integrations section (single Strava card, `max-w-md` layout), pricing bullets (all 4 cards), Ana Ribeiro testimonial (rewritten), CTA banner, and footer badges

## Decisions Made
- Single shared flag for both interactive UI surfaces (login button, settings card), as specified by the plan
- Landing page copy edited directly as plain text, no flag-gating, since git history is the revert path
- Testimonial rewrite kept the same persona/achievement/tone, replacing the Google Health/HRV/sleep claim with a Strava-data-driven claim
- Single remaining integration card uses a `max-w-md` container instead of the previous two-column grid

## Deviations from Plan

None - plan executed exactly as written. The plan-checker's INFO note (that `GoogleHealthIcon` is not defined in `src/app/page.tsx`, unlike `IntegrationsSection.tsx`) was confirmed accurate during execution: `grep -n Google src/app/page.tsx` after all edits returned only the untouched Suporte footer comment line, with no `GoogleHealthIcon` reference to clean up in that file.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required. This is a pure client-side UI change; flipping `GOOGLE_INTEGRATION_ENABLED` back to `true` in `src/shared/config/featureFlags.ts` fully re-enables both gated surfaces with no other changes needed.

## Next Phase Readiness
- Google authentication and Google Health integration are fully hidden from the UI while all backend capability remains intact
- Re-enabling is a one-line flag flip; no blockers for future Google integration work

---
*Phase: quick-261211-lc6*
*Completed: 2026-12-11*

## Self-Check: PASSED

All created/modified files verified to exist on disk; both task commits (`a3c1e8e`, `956aaf4`) verified in git log.
