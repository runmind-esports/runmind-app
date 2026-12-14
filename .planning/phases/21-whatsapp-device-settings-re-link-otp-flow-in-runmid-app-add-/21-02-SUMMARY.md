---
phase: 21-whatsapp-device-settings-re-link-otp-flow-in-runmid-app-add-
plan: 02
subsystem: ui
tags: [react, tailwind, whatsapp, otp, password-confirm]

# Dependency graph
requires:
  - phase: 21-01
    provides: "useWhatsAppDevice hook (status/OTP/unlink state machine), whatsapp-device i18n translations, WhatsAppDeviceErrorCode type"
provides:
  - "UnlinkConfirmModal — scoped password re-auth modal gating device unlink"
  - "WhatsAppDeviceCard — 3-state (not-linked / awaiting-code / linked) device management card"
  - "WhatsAppDeviceSection — settings-page section wrapper mirroring IntegrationsSection"
affects: ["21-03"]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Feature-local modal (no new src/components/ui/ Dialog primitive) reusing the settings page's existing inline modal shell classes, per D-21-11"
    - "Prev-value useRef + useEffect to auto-close a confirmation modal on a successful mutation transition"

key-files:
  created:
    - src/features/whatsapp-device/components/UnlinkConfirmModal.tsx
    - src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx
    - src/features/whatsapp-device/components/WhatsAppDeviceSection.tsx
  modified:
    - src/features/whatsapp-device/types/whatsapp-device.types.ts
    - src/features/whatsapp-device/hooks/useWhatsAppDevice.ts

key-decisions:
  - "Preliminary fix (before plan tasks): renamed WhatsAppDeviceErrorCode union members INVALID_CODE/WRONG_PASSWORD -> INVALID_OTP/INVALID_PASSWORD to match runmid-api's actually-shipped sentinel codes, resolving the cross-plan naming gap flagged in 21-01-SUMMARY.md. This plan's components were written directly against the corrected names."
  - "Modal/card descriptions that the i18n file wrote as fixed strings (modalDescription, awaitingCodeDescription) are not literal {phone}-placeholder templates in translations.ts (Plan 01 output, not touched by this plan) -- interpolated the phone/pendingPhone value by appending it in parentheses after the translated string rather than modifying the i18n file, keeping this plan's file scope to the 3 listed components."

patterns-established:
  - "3-state feature card pattern: single component branches on 2 hook booleans/strings (isLinked, pendingPhone) to render exactly one UI state, replacing IntegrationCard's binary connect/disconnect model for multi-step flows"

requirements-completed: [WA-DEVICE-01, WA-DEVICE-02, WA-DEVICE-03, WA-DEVICE-04, WA-DEVICE-05]

# Metrics
duration: ~15min
completed: 2026-12-14
---

# Phase 21 Plan 02: WhatsApp Device UI Layer Summary

**Password-gated unlink modal plus a 3-state (not-linked / awaiting-code / linked) WhatsApp device card built with Tailwind-only styling mirroring IntegrationCard's visual language, consuming Plan 01's `useWhatsAppDevice` hook directly**

## Performance

- **Duration:** ~15 min
- **Started:** 2026-12-14T13:02:00Z (approx)
- **Completed:** 2026-12-14T13:17:28Z
- **Tasks:** 2/2 completed (plus 1 preliminary fix task)
- **Files modified:** 3 created, 2 modified (preliminary fix)

## Accomplishments
- Resolved the `INVALID_CODE`/`WRONG_PASSWORD` vs `INVALID_OTP`/`INVALID_PASSWORD` cross-plan naming gap flagged by 21-01, before touching any 21-02 code
- `UnlinkConfirmModal`: scoped feature-local password re-auth modal (no new Radix Dialog primitive), reusing the settings page's existing inline modal shell classes exactly
- `WhatsAppDeviceCard`: single component rendering exactly one of 3 mutually exclusive states (not-linked / awaiting-code / linked), matching `IntegrationCard`'s rounded-2xl / status-pill / full-width-pill-button visual language by eye
- `WhatsAppDeviceSection`: thin section wrapper mirroring `IntegrationsSection`'s heading + `space-y` shape
- Unlink can only ever fire through `UnlinkConfirmModal.onConfirm` — `WhatsAppDeviceCard`'s "Desvincular" button only opens the modal (T-21-06 verified via grep)

## Task Commits

Each task was committed atomically:

1. **Preliminary fix: rename WhatsAppDeviceErrorCode union to INVALID_OTP/INVALID_PASSWORD** - `8546518` (fix)
2. **Task 1: Build the password-confirm modal** - `5a11306` (feat)
3. **Task 2: Build the 3-state device card and section wrapper** - `8b110d2` (feat)

**Plan metadata:** (this commit) `docs(21-02): complete whatsapp-device UI layer plan`

## Files Created/Modified
- `src/features/whatsapp-device/types/whatsapp-device.types.ts` - `WhatsAppDeviceErrorCode` union renamed to match runmid-api's shipped sentinels; stale "known gap" doc comment rewritten to state resolution
- `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts` - `extractErrorCode` literal comparisons updated to `INVALID_OTP`/`INVALID_PASSWORD`
- `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx` - password re-auth modal, `type="password"` input, never logged, inline `INVALID_PASSWORD` error row, stacked confirm/cancel buttons with loading state
- `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx` - 3-state card (not-linked phone input / awaiting-code OTP input / linked status+unlink), auto-closes the unlink modal on a successful unlink via a prev-isUnlinking ref
- `src/features/whatsapp-device/components/WhatsAppDeviceSection.tsx` - settings-page section wrapper rendering `<WhatsAppDeviceCard />`

## Decisions Made
- Carried out the coordinated error-code rename 21-01 explicitly deferred, as a dedicated preliminary commit before any 21-02 task work, so the plan's hardcoded `INVALID_OTP`/`INVALID_PASSWORD` literal comparisons (already present in the on-disk 21-02-PLAN.md) have a real, matching union to compile against.
- Interpolated `phone`/`pendingPhone` into `modalDescription`/`awaitingCodeDescription` by appending the value in parentheses rather than modifying Plan 01's i18n file (out of this plan's file scope) — see key-decisions above.

## Deviations from Plan

### Auto-fixed Issues

**1. [Preliminary task, not a Rule 1-4 deviation] Error-code union rename, explicitly instructed and pre-authorized before plan execution began**
- **Found during:** Preliminary fix task (before Task 1)
- **Issue:** 21-01 committed `WhatsAppDeviceErrorCode` with draft names `INVALID_CODE`/`WRONG_PASSWORD`; runmid-api's actually-shipped sentinels are `INVALID_OTP`/`INVALID_PASSWORD`. 21-02-PLAN.md (patched on disk ahead of this execution) hardcodes comparisons against the corrected names.
- **Fix:** Renamed the 2 union members in `whatsapp-device.types.ts`, updated the 2 literal comparisons in `useWhatsAppDevice.ts`'s `extractErrorCode`, rewrote both files' doc comments from "known gap" framing to "resolved" framing.
- **Files modified:** `src/features/whatsapp-device/types/whatsapp-device.types.ts`, `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts`
- **Verification:** `grep -rn "INVALID_CODE\|WRONG_PASSWORD" src/` returns only an unrelated pre-existing match (`GOOGLE_HEALTH_INVALID_CODE` in `src/features/google-health/types/index.ts`, a different feature's own sentinel, substring match only — confirmed pre-existing via `git log`). `npm run build && npm run lint` both pass.
- **Committed in:** `8546518`

No Rule 1-4 deviations occurred during the plan's own 2 tasks — both were implemented directly per `21-02-PLAN.md`'s `<action>` blocks.

---

**Total deviations:** 1 preliminary/pre-authorized fix (error-code rename), 0 Rule 1-4 deviations during plan execution.
**Impact on plan:** The preliminary rename was a prerequisite for the plan's own code (which hardcodes the corrected names) to compile and behave correctly against the real backend. No scope creep beyond the 2 files explicitly named in the task instructions.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required. Build/lint/typecheck only; end-to-end smoke testing against the live runmid-api backend remains deferred to Plan 21-03 per the cross-repo dependency note already in STATE.md.

## Next Phase Readiness
- `UnlinkConfirmModal`, `WhatsAppDeviceCard`, `WhatsAppDeviceSection` are all importable and ready for Plan 21-03 to wire into the barrel (`index.ts`) and mount on `src/app/settings/page.tsx` alongside `IntegrationsSection`.
- The `INVALID_CODE`/`WRONG_PASSWORD` naming gap flagged by 21-01 is now fully resolved across types, hook, and this plan's components — no outstanding cross-repo reconciliation item remains for error-code naming.
- No blockers for proceeding to Plan 21-03.

## Self-Check: PASSED

- FOUND: src/features/whatsapp-device/components/UnlinkConfirmModal.tsx
- FOUND: src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx
- FOUND: src/features/whatsapp-device/components/WhatsAppDeviceSection.tsx
- FOUND commit: 8546518
- FOUND commit: 5a11306
- FOUND commit: 8b110d2

---
*Phase: 21-whatsapp-device-settings-re-link-otp-flow-in-runmid-app-add-*
*Completed: 2026-12-14*
