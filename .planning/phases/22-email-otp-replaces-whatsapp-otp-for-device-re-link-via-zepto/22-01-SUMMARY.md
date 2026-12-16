---
phase: 22-email-otp-replaces-whatsapp-otp-for-device-re-link-via-zepto
plan: 01
subsystem: ui
tags: [react, typescript, tanstack-query, whatsapp-device, i18n, otp]

# Dependency graph
requires:
  - phase: 21-whatsapp-device-settings-re-link-otp-flow-in-runmid-app-add-
    provides: "Shipped whatsapp-device feature module (types, service, hook, i18n, UnlinkConfirmModal, WhatsAppDeviceCard) with OAuth-redirect REAUTH_REQUIRED reauth flow"
provides:
  - "WhatsAppDeviceErrorCode widened with draft INVALID_CODE/EMAIL_SEND_FAILED/RATE_LIMITED literals"
  - "whatsappDeviceApi.sendUnlinkCode() / verifyUnlinkCode(code) against the draft POST /unlink/send-code, /unlink/verify-code contract"
  - "useWhatsAppDevice() returns hasEmailOnFile, sendCode/isSendingCode/sendCodeErrorCode, verifyCode/isVerifyingCode/verifyCodeErrorCode"
  - "UnlinkConfirmModal 6-state (A-F) email-OTP code-input UI, OAuth fallback preserved for no-email users"
  - "WhatsAppDeviceCard ref-guarded auto-send-on-reauth-entry effect"
affects: [runmid-api Phase (email-OTP unlink-reauth companion backend), future whatsapp-device error-code reconciliation]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "TanStack Query mutation + typed error-code extraction, extended (not replaced) for a second error-carrying field (has_email) on the same 401 body"
    - "Ref-guarded one-shot useEffect for auto-firing a mutation exactly once per state transition (3rd instance of this pattern in WhatsAppDeviceCard)"
    - "Hand-rolled 60s cooldown timer via useState + setInterval with functional updater (no countdown library)"

key-files:
  created: []
  modified:
    - src/features/whatsapp-device/types/whatsapp-device.types.ts
    - src/features/whatsapp-device/services/whatsappDeviceApi.ts
    - src/features/whatsapp-device/i18n/translations.ts
    - src/features/whatsapp-device/hooks/useWhatsAppDevice.ts
    - src/features/whatsapp-device/components/UnlinkConfirmModal.tsx
    - src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx

key-decisions:
  - "DRAFT contract: endpoint paths (/unlink/send-code, /unlink/verify-code), error codes (INVALID_CODE/EMAIL_SEND_FAILED/RATE_LIMITED), and has_email field name are unconfirmed against runmid-api's actual shipped backend (which doesn't exist yet) -- flagged in code comments for reconciliation, same precedent as Phase 21's INVALID_CODE/WRONG_PASSWORD -> INVALID_OTP/INVALID_PASSWORD incident"
  - "OAuth fallback (State F) kept byte-for-byte except description copy -- confirmed by RESEARCH.md as the majority-case path today (Strava-only signups have no Email field), not legacy dead code"
  - "Single masked text input (not 6 separate boxes) for the code field, recovered from this codebase's own pre-Phase-21 git history (commit 8b110d2)"
  - "Local code-input/cooldown state in UnlinkConfirmModal resets on modal reopen (isOpen false->true transition) -- an addition beyond the plan's literal text, needed because the component instance persists across opens/closes and would otherwise leak stale digits/cooldown into the next unlink attempt"

patterns-established:
  - "Second trust signal on one 401 body (has_email alongside code) extracted via a parallel extractXxx() helper, both sharing the same widened ErrorBodyShape interface"

requirements-completed: []

# Metrics
duration: ~5min
completed: 2026-12-16
---

# Phase 22 Plan 01: Email-OTP Unlink Reauth Summary

**Replaced `UnlinkConfirmModal`'s OAuth-redirect reauth step with a 6-digit email-OTP code-input flow (auto-sent, verify+unlink combined), keeping Google/Strava OAuth buttons alive as the fallback for users with no email on file.**

## Performance

- **Duration:** ~5 min (commit span 18:01:11 - 18:04:41 -03:00)
- **Started:** 2026-12-16T21:01:11Z (approx, first task commit)
- **Completed:** 2026-12-16T21:04:41Z
- **Tasks:** 3
- **Files modified:** 6

## Accomplishments
- `WhatsAppDeviceErrorCode` widened with 3 new draft literals (`INVALID_CODE`, `EMAIL_SEND_FAILED`, `RATE_LIMITED`) alongside the existing `REAUTH_REQUIRED`
- `whatsappDeviceApi` gained `sendUnlinkCode()` / `verifyUnlinkCode(code)` calling the two documented-but-unshipped runmid-api endpoints via `runmidApiClient.post`
- `useWhatsAppDevice()` extended with `hasEmailOnFile` (defaults `true`, only `has_email: false` flips it), `sendCode`/`isSendingCode`/`sendCodeErrorCode`, `verifyCode`/`isVerifyingCode`/`verifyCodeErrorCode`; `cancelUnlink` now resets all three mutations
- `UnlinkConfirmModal`'s `needsReauth` branch redesigned into the full 6-state machine (A: auto-sending, B: code-input ready, C: verifying, D: invalid-code, E: send-failure, F: no-email OAuth fallback) per `22-UI-SPEC.md`
- `WhatsAppDeviceCard` auto-fires `sendCode()` exactly once per reauth-step entry via a third ref-guarded effect (`hasTriggeredSendCodeRef`), reset on modal close
- `npm run build` and `npm run lint` both pass clean (zero new warnings/errors)

## Task Commits

Each task was committed atomically:

1. **Task 1: Widen type contracts, service methods, and i18n copy** - `8323400` (feat)
2. **Task 2: Extend useWhatsAppDevice hook with send-code/verify-code mutations** - `1c92acb` (feat)
3. **Task 3: Redesign UnlinkConfirmModal into the 6-state UI, wire auto-send effect, final build/lint gate** - `b567f20` (feat)

_No TDD tasks in this plan (`tdd="false"` on all three)._

## Files Created/Modified
- `src/features/whatsapp-device/types/whatsapp-device.types.ts` - `WhatsAppDeviceErrorCode` widened with draft `INVALID_CODE`/`EMAIL_SEND_FAILED`/`RATE_LIMITED` literals + reconciliation-caveat JSDoc
- `src/features/whatsapp-device/services/whatsappDeviceApi.ts` - added `sendUnlinkCode()` / `verifyUnlinkCode(code)` methods
- `src/features/whatsapp-device/i18n/translations.ts` - added 10 new ptBR+en keys for the code-input step
- `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts` - added `extractHasEmail()`, `sendCodeMutation`/`verifyCodeMutation`, extended `cancelUnlink` and the hook's return shape
- `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx` - `needsReauth` branch redesigned into the 6-state (A-F) machine; added local `code`/`cooldown` state and three new guarded effects
- `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx` - destructured 7 new hook values, added `hasTriggeredSendCodeRef` auto-send effect, threaded 7 new props into `UnlinkConfirmModal`

## Decisions Made
- Kept all cross-repo contract naming (endpoint paths, error codes, `has_email` field) explicitly marked DRAFT in code comments, per the plan's objective and RESEARCH.md Pitfall 1 -- no attempt was made to guess-and-silently-ship these as final, since this exact category of mismatch already happened once in Phase 21
- Used a single masked `<input>` (not 6 separate digit boxes) for the code field, per RESEARCH.md's recommendation and the codebase's own git history precedent
- Hardcoded "Confirmar código" as literal text (not a new i18n key) for the verify button label, matching the plan's action text and the existing modal's precedent of hardcoding "Confirmando..." in step 1 without a translation key

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Reset local code-input/cooldown state on modal reopen**
- **Found during:** Task 3 (UnlinkConfirmModal redesign)
- **Issue:** `UnlinkConfirmModal` is never unmounted by its parent card (only its `isOpen` prop toggles via `if (!isOpen) return null`), so the newly-added local `code` and `cooldown` state would persist stale values (a previously-typed/invalid code, a running cooldown) across a close-then-reopen of the modal -- a correctness bug directly introduced by this task's own new state, not present in the plan's literal text
- **Fix:** Added a ref-guarded `useEffect` watching `isOpen`'s false->true transition that resets `code` to `''` and `cooldown` to `0`
- **Files modified:** `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx`
- **Verification:** `npm run build` and `npm run lint` both pass clean; logic reviewed against React hooks rules (effect fires only on the open transition, not every render)
- **Committed in:** `b567f20` (Task 3 commit)

---

**Total deviations:** 1 auto-fixed (Rule 1 - bug)
**Impact on plan:** Necessary for correctness of the new local state this task introduced. No scope creep -- confined to the same file/component the plan already targeted.

## Issues Encountered
None.

## User Setup Required

None - no external service configuration required by this plan. ZeptoMail env var configuration (`ZEPTOMAIL_ENABLED`, `ZEPTOMAIL_API_KEY`, etc.) is entirely a runmid-api backend concern per D-22-8, intentionally out of scope here.

## Known Stubs

None. All new UI states are wired to real hook/mutation state (`isSendingCode`, `sendCodeErrorCode`, `isVerifyingCode`, `verifyCodeErrorCode`, `hasEmailOnFile`) -- no hardcoded empty values or placeholder copy reaches rendering.

## Threat Flags

None. All new network surface (`POST /unlink/send-code`, `POST /unlink/verify-code`) and the new `has_email` 401-body field were already identified and dispositioned in the plan's own `<threat_model>` (T-22-01 through T-22-06, T-22-SC) -- no additional trust boundary was introduced beyond what the plan anticipated.

## Next Phase Readiness

This frontend plan ships independently of runmid-api's companion phase, following the exact precedent of Phases 19 and 21. Real end-to-end smoke testing (both the `has_email: true` code-input path and the `has_email: false` OAuth-fallback path -- per RESEARCH.md Pitfall 2, the fallback is the majority-case path today) is deferred until runmid-api ships the two new endpoints (`POST /api/v1/whatsapp/device/unlink/send-code`, `POST /api/v1/whatsapp/device/unlink/verify-code`) and the `has_email` field on the `REAUTH_REQUIRED` 401 body.

**Pending cross-repo coordination before go-live:**
- Reconcile `INVALID_CODE`/`EMAIL_SEND_FAILED`/`RATE_LIMITED` against runmid-api's actual shipped sentinel codes (flagged throughout code comments as DRAFT)
- Confirm the `has_email` field name/shape (snake_case assumed per RESEARCH.md Assumption A3) on the `REAUTH_REQUIRED` 401 body
- Confirm the two endpoint paths match runmid-api's actual shipped routes

No blockers for this repo's own build/lint/type-check gates -- all three pass clean.

---
*Phase: 22-email-otp-replaces-whatsapp-otp-for-device-re-link-via-zepto*
*Completed: 2026-12-16*
