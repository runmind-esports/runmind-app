---
phase: 21-whatsapp-device-settings-re-link-otp-flow-in-runmid-app-add-
plan: 01
subsystem: api
tags: [whatsapp, react-query, axios, typescript, i18n]

# Dependency graph
requires:
  - phase: 19-whatsapp-deep-link-handler
    provides: whatsapp-cta feature module (service/hook/i18n shape to mirror)
provides:
  - "DeviceStatus / SendOtpPayload / VerifyOtpPayload / UnlinkPayload / WhatsAppDeviceErrorCode type contracts"
  - "whatsappDeviceApi service (getDevice/sendOtp/verifyOtp/unlink) over runmidApiClient"
  - "useWhatsAppDevice hook (status query + OTP/unlink mutation state machine)"
  - "whatsapp-device i18n translations (ptBR/en, 26 keys)"
affects: ["21-02", "21-03"]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Service layer maps backend snake_case wire responses onto clean camelCase domain types at the service boundary (whatsappDeviceApi.toDeviceStatus)"

key-files:
  created:
    - src/features/whatsapp-device/types/whatsapp-device.types.ts
    - src/features/whatsapp-device/services/whatsappDeviceApi.ts
    - src/features/whatsapp-device/hooks/useWhatsAppDevice.ts
    - src/features/whatsapp-device/i18n/translations.ts
  modified: []

key-decisions:
  - "Kept this phase's original draft error-code names (INVALID_CODE/WRONG_PASSWORD) instead of renaming to runmid-api's actually-shipped sentinel codes (INVALID_OTP/INVALID_PASSWORD), to stay contract-consistent with already-authored Plan 21-02 which hardcodes literal comparisons against the draft names -- flagged as a required follow-up fix before end-to-end go-live"
  - "Mapped runmid-api's shipped snake_case Device wire shape (user_id/phone/tenant_slug/linked_at/unlinked_at/init_token_consumed) onto the clean DeviceStatus{phone, linkedAt} type inside the service layer only -- invisible to downstream Plan 21-02/21-03 consumers, so applied without a corresponding cross-plan conflict"

patterns-established:
  - "whatsapp-device feature module structure: types/ -> services/ -> hooks/ -> i18n/, mirroring whatsapp-cta exactly"

requirements-completed: [WA-DEVICE-07, WA-DEVICE-08]

# Metrics
duration: ~12min
completed: 2026-12-14
---

# Phase 21 Plan 01: WhatsApp Device Data Layer Summary

**Typed service/hook/i18n foundation for the Settings WhatsApp device card (status query, phone→OTP→verify, password-gated unlink) wrapping runmid-api's device-proxy endpoints via `runmidApiClient`**

## Performance

- **Duration:** ~12 min
- **Started:** 2026-12-14T10:05:00-03:00 (approx)
- **Completed:** 2026-12-14T10:10:00-03:00
- **Tasks:** 3/3 completed
- **Files modified:** 4 created, 0 modified

## Accomplishments
- Type contracts (`DeviceStatus`, `SendOtpPayload`, `VerifyOtpPayload`, `UnlinkPayload`, `WhatsAppDeviceErrorCode`) with zero `any`
- Service layer (`whatsappDeviceApi`) calling `runmidApiClient` exclusively, with a 404→null branch on `getDevice` and a snake_case→camelCase wire mapper
- `useWhatsAppDevice` hook: `retry:false` status query gated on auth, OTP send/verify mutation pair with `pendingPhone` state machine, unlink mutation, `cancelOtp` reset
- `i18n/translations.ts` with 26 pt-BR (primary) + 26 English keys, same `getTranslations()` shape as `whatsapp-cta`

## Task Commits

Each task was committed atomically:

1. **Task 1: Define type contracts** - `627333b` (feat)
2. **Task 2: Build the service layer** - `3777052` (feat)
3. **Task 3: Build the hook and i18n translations** - `b740a1b` (feat)

**Plan metadata:** (this commit) `docs(21-01): complete whatsapp-device data layer plan`

## Files Created/Modified
- `src/features/whatsapp-device/types/whatsapp-device.types.ts` - DeviceStatus/SendOtpPayload/VerifyOtpPayload/UnlinkPayload/WhatsAppDeviceErrorCode
- `src/features/whatsapp-device/services/whatsappDeviceApi.ts` - getDevice/sendOtp/verifyOtp/unlink over runmidApiClient, snake_case→camelCase mapping
- `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts` - status query + 3 mutations + pendingPhone/cancelOtp state machine
- `src/features/whatsapp-device/i18n/translations.ts` - ptBR/en translations + getTranslations()

## Decisions Made
- Verified the live API contract against runmid-api's actually-committed code (`internal/whatsappdevice/domain/device.go`, `domain/errors.go`, `ports/chatagent_client.go`, plus the full `06-01-PLAN.md`/`06-02-PLAN.md`) rather than relying solely on the pre-implementation `06-CONTEXT.md` draft that this plan's `<interfaces>` section was based on, per D-21-8's explicit directive.
- Error-code naming divergence resolved in favor of cross-plan consistency over strict backend-accuracy (see Deviations below) — this is a deliberate, documented tradeoff, not an oversight.
- Wire-shape mapping (snake_case → camelCase) resolved in favor of backend accuracy since it's fully internal to the service layer and invisible to Plan 21-02/21-03.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] Mapped runmid-api's actual snake_case wire response onto the clean `DeviceStatus` type**
- **Found during:** Task 2 (service layer)
- **Issue:** This plan's `<interfaces>` section (based on the pre-implementation `06-CONTEXT.md` draft) assumed `GET /api/v1/whatsapp/device` and `POST .../verify-otp` return `{phone, linkedAt}` directly. Cross-checking runmid-api's now-committed `internal/whatsappdevice/domain/device.go` (and `06-01-PLAN.md`'s `DeviceResponse` spec, which mirrors it 1:1) shows the actual wire shape is `{user_id, phone, tenant_slug, linked_at, unlinked_at, init_token_consumed}` — snake_case, with extra fields. Treating the raw response as `DeviceStatus` directly would have made `status.linkedAt` always `undefined`.
- **Fix:** Added an internal (non-exported) `DeviceWireResponse` interface matching the real snake_case shape, and a `toDeviceStatus()` mapper in `whatsappDeviceApi.ts` that both `getDevice` and `verifyOtp` route their raw axios response through before returning. The exported `DeviceStatus` type and every downstream consumer (hook, future Plan 21-02/21-03 components) are unaffected and still see the clean `{phone, linkedAt}` shape originally specified.
- **Files modified:** `src/features/whatsapp-device/services/whatsappDeviceApi.ts`
- **Verification:** `npx tsc --noEmit` clean; manual review of runmid-api's committed `domain.Device` struct tags.
- **Committed in:** `3777052` (Task 2 commit)

### Known Flagged Divergence (not auto-fixed — tracked for follow-up)

**runmid-api's shipped error-code sentinels are named `INVALID_OTP` / `INVALID_PASSWORD`, not `INVALID_CODE` / `WRONG_PASSWORD`.**
- **Found during:** Task 1 (type contracts), confirmed via runmid-api's committed `internal/whatsappdevice/domain/errors.go` and both `06-01-PLAN.md`/`06-02-PLAN.md`.
- **Why not auto-fixed:** Plan 21-02 (already authored, not touched by this execution) hardcodes literal comparisons against `'INVALID_CODE'` and `'WRONG_PASSWORD'` (e.g. `errorCode === 'WRONG_PASSWORD'`, `verifyErrorCode === 'INVALID_CODE'`) in its component logic and i18n key wiring. Renaming the union in this plan alone would silently desync from Plan 21-02's already-fixed expectations without any corresponding fix there, which is out of this plan's scope to edit.
- **Current behavior:** A real `401 INVALID_OTP` (from `verify-otp`) or `401 INVALID_PASSWORD` (from `DELETE`) response will not match any literal in `extractErrorCode`, falls through to `null`, and the UI will show the generic error message (`errorGeneric`) instead of the specific one (`errorInvalidCode`/`errorWrongPassword`). Every other code path (`RATE_LIMITED`, `DEVICE_ALREADY_LINKED`, the 404→null branch, and the overall request/response plumbing) is unaffected and correct.
- **Recommended resolution:** Before end-to-end smoke testing against the live runmid-api (whose HTTP handler for this phase did not exist yet as of this writing — only `domain`/`ports` were committed), do a single coordinated rename pass across this module's `WhatsAppDeviceErrorCode` union + `extractErrorCode` plus Plan 21-02/21-03's consumers, OR confirm with the runmid-api team whether the response `code` field will be aliased to match this frontend's naming.
- **Impact:** Scoped to exactly 2 error-display edge cases (wrong OTP code, wrong unlink password) showing a generic message instead of a specific one. No functional/security impact — `DeviceStatus`, auth, and the OTP/unlink flows themselves work correctly regardless of this naming mismatch.

---

**Total deviations:** 1 auto-fixed (Rule 1 - wire-shape bug), 1 flagged-but-intentionally-deferred (cross-plan error-code naming consistency)
**Impact on plan:** The auto-fixed wire-shape mapping was necessary for `DeviceStatus` to ever be populated correctly — without it `linkedAt` would always be `undefined`. The deferred error-code naming issue is cosmetic (generic vs. specific error copy) and intentionally traded off to avoid desyncing from already-authored Plan 21-02.

## Issues Encountered
None beyond the two items documented above under Deviations.

## User Setup Required
None - no external service configuration required. Backend endpoints (runmid-api Phase 6) do not need to be live for this plan — it's build/lint/typecheck only, matching the plan's own verification gate (full E2E smoke test deferred to Plan 21-03 per cross-repo dependency note already in STATE.md for the sibling whatsapp-cta phase).

## Next Phase Readiness
- `whatsappDeviceApi`, `useWhatsAppDevice`, and the i18n translations are all importable and ready for Plan 21-02's components to consume directly.
- Plan 21-02/21-03 implementers should be aware of the flagged error-code naming divergence above — it does not block their work (the hook already surfaces `sendOtpErrorCode`/`verifyErrorCode`/`unlinkErrorCode` exactly as specified) but the specific-vs-generic error copy distinction for 2 edge cases won't manifest correctly against the real backend until reconciled.
- No blockers for proceeding to Plan 21-02.

## Self-Check: PASSED

- FOUND: src/features/whatsapp-device/types/whatsapp-device.types.ts
- FOUND: src/features/whatsapp-device/services/whatsappDeviceApi.ts
- FOUND: src/features/whatsapp-device/hooks/useWhatsAppDevice.ts
- FOUND: src/features/whatsapp-device/i18n/translations.ts
- FOUND commit: 627333b
- FOUND commit: 3777052
- FOUND commit: b740a1b

---
*Phase: 21-whatsapp-device-settings-re-link-otp-flow-in-runmid-app-add-*
*Completed: 2026-12-14*
