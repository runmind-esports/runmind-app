---
phase: 21-whatsapp-device-settings-re-link-otp-flow-in-runmid-app-add-
plan: 03
subsystem: ui
tags: [react, nextjs, barrel-exports, settings, whatsapp]

# Dependency graph
requires:
  - phase: 21-01
    provides: "whatsappDeviceApi service, useWhatsAppDevice hook, whatsapp-device i18n translations, type contracts"
  - phase: 21-02
    provides: "UnlinkConfirmModal, WhatsAppDeviceCard, WhatsAppDeviceSection components"
provides:
  - "src/features/whatsapp-device/index.ts barrel (full public API of the feature module)"
  - "WhatsAppDeviceSection mounted in src/app/settings/page.tsx Integrações tab, alongside IntegrationsSection"
affects: []

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Settings tab render blocks that need multiple sections wrap them in a shared `space-y-8` div rather than stacking bare JSX siblings"

key-files:
  created:
    - src/features/whatsapp-device/index.ts
  modified:
    - src/app/settings/page.tsx

key-decisions:
  - "Verified via git diff that src/features/whatsapp-cta/ and src/features/onboarding/components/PlanilhaScreen.tsx are byte-for-byte unchanged across all of Phase 21's commits (D-21-4, D-21-6) -- no accidental scope creep into frozen files"
  - "Confirmed the plan's stated 'WhatsAppCTA count unchanged' acceptance criterion holds (3 occurrences before and after: 1 import + 2 renders) -- the plan text said '2' but the actual pre-existing count was 3; the real invariant (no regression) was verified correct"

patterns-established: []

requirements-completed: [WA-DEVICE-06, WA-DEVICE-09]

# Metrics
duration: ~8min
completed: 2026-12-14
---

# Phase 21 Plan 03: WhatsApp Device Barrel Export & Settings Mount Summary

**Wired the whatsapp-device feature module's public barrel into Settings, mounting `WhatsAppDeviceSection` alongside `IntegrationsSection` in the Integrações tab, closing Phase 21 with a clean `npm run build`/`npm run lint` gate**

## Performance

- **Duration:** ~8 min
- **Started:** 2026-12-14T13:16:00Z (approx)
- **Completed:** 2026-12-14T13:24:34Z
- **Tasks:** 2/2 completed
- **Files modified:** 1 created, 1 modified

## Accomplishments
- `src/features/whatsapp-device/index.ts` barrel re-exporting all 3 components, the hook, the service, the i18n helper, and all 5 types — mirroring `whatsapp-cta/index.ts`'s section-divider convention exactly
- `WhatsAppDeviceSection` mounted in `src/app/settings/page.tsx`'s `'integrations'` tab, rendering above `IntegrationsSection` inside a shared `space-y-8` wrapper
- Verified zero regressions to Phase 19's WhatsApp CTA (`'whatsapp'` tab + success-modal blocks untouched, `whatsapp-cta/` and `onboarding/components/PlanilhaScreen.tsx` confirmed byte-for-byte unchanged via `git diff`)
- `npm run build` and `npm run lint` both pass clean — the mandatory end-of-phase gate

## Task Commits

Each task was committed atomically:

1. **Task 1: Barrel export** - `aba16ff` (feat)
2. **Task 2: Mount in Settings and run the build/lint gate** - `7d216fd` (feat)

**Plan metadata:** (this commit) `docs(21-03): complete whatsapp-device settings mount plan`

## Files Created/Modified
- `src/features/whatsapp-device/index.ts` - Barrel exporting `WhatsAppDeviceSection`/`WhatsAppDeviceCard`/`UnlinkConfirmModal` (components), `useWhatsAppDevice` (hook), `whatsappDeviceApi` (service), `getWhatsAppDeviceTranslations` (i18n), and `DeviceStatus`/`SendOtpPayload`/`VerifyOtpPayload`/`UnlinkPayload`/`WhatsAppDeviceErrorCode` (types)
- `src/app/settings/page.tsx` - Added `WhatsAppDeviceSection` import; `'integrations'` tab now renders `<div className="space-y-8"><WhatsAppDeviceSection /><IntegrationsSection /></div>` instead of bare `<IntegrationsSection />`

## Decisions Made
- Followed the plan's exact JSX shape for the combined render block (`space-y-8` wrapper, `WhatsAppDeviceSection` first per D-21-5's "newer, more actionable item first" rationale).
- Did not touch `src/features/whatsapp-cta/` or `src/features/onboarding/components/PlanilhaScreen.tsx` — confirmed via `git diff HEAD~2 HEAD --stat` showing zero changes to either path across both of this plan's commits.

## Deviations from Plan

None - plan executed exactly as written. Both tasks matched their `<action>` blocks verbatim; all acceptance criteria and verification commands in `21-03-PLAN.md` passed on the first attempt.

One cosmetic note (not a deviation, just a verification clarification): the plan's acceptance criteria text asserted `grep -c "WhatsAppCTA" src/app/settings/page.tsx` "is unchanged from before this plan (still 2 occurrences)" — the actual pre- and post-plan count is 3 (1 import line + 2 render call sites), not 2. The real invariant the plan cared about — no regression, count identical before/after — holds exactly as intended; only the plan's own enumerated expectation was off by one, which does not affect correctness.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required. Build/lint only; end-to-end OTP smoke testing against the live runmid-api backend remains deferred until runmid-api Phase 6 (device-binding proxy) and chat-agent Phase 16 ship and deploy, per this plan's own `<success_criteria>` cross-repo note. Until then, `GET /api/v1/whatsapp/device` returns a network/connection error in production, which this module's existing defensive handling (404→null branch, generic error fallback) already treats as "not linked" rather than crashing.

## Next Phase Readiness
- Phase 21 (WhatsApp Device Settings & Re-link OTP Flow) is now **complete**: all 3 plans (21-01 data layer, 21-02 UI layer, 21-03 barrel + settings mount) shipped, committed, and verified.
- A logged-in user visiting `/settings` → Integrações tab now sees the WhatsApp device card (not-linked / awaiting-code / linked, depending on backend state) directly above the existing Strava/Google Health integration cards.
- Remaining cross-repo dependency (unchanged from Phase 19/21 planning): runmid-api's Phase 6 device-binding proxy and chat-agent's Phase 16 must ship and deploy before real end-to-end OTP verification can be smoke-tested in production. This frontend code is complete and defensively handles the not-yet-deployed-backend case.
- No blockers for proceeding to the next phase in the roadmap.

## Self-Check: PASSED

- FOUND: src/features/whatsapp-device/index.ts
- FOUND: src/app/settings/page.tsx (modified)
- FOUND commit: aba16ff
- FOUND commit: 7d216fd

---
*Phase: 21-whatsapp-device-settings-re-link-otp-flow-in-runmid-app-add-*
*Completed: 2026-12-14*
