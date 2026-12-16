---
phase: 22-email-otp-replaces-whatsapp-otp-for-device-re-link-via-zepto
fixed_at: 2026-12-16T21:20:00Z
review_path: .planning/phases/22-email-otp-replaces-whatsapp-otp-for-device-re-link-via-zepto/22-REVIEW.md
iteration: 1
findings_in_scope: 6
fixed: 5
skipped: 1
status: partial
---

# Phase 22: Code Review Fix Report

**Fixed at:** 2026-12-16T21:20:00Z
**Source review:** .planning/phases/22-email-otp-replaces-whatsapp-otp-for-device-re-link-via-zepto/22-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 6 (1 critical, 5 warnings; `fix_scope: critical_warning`)
- Fixed: 5
- Skipped: 1

## Fixed Issues

### CR-01: Unlink failures on unrecognized error codes are silently treated as success (modal auto-closes without unlinking)

**Files modified:** `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts`, `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx`, `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx`
**Commit:** c97003b
**Applied fix:** Exposed `unlinkMutation.isError` from `useWhatsAppDevice` as a new `unlinkFailed` boolean. The modal auto-close effect in `WhatsAppDeviceCard` now gates on `!unlinkFailed` instead of `unlinkErrorCode === null` (which was `null` both on success and on unrecognized errors). `unlinkFailed` is also threaded down to `UnlinkConfirmModal`, which now renders `t.errorGeneric` in the plain-confirm step when an unlink attempt fails with an error code the frontend doesn't recognize (e.g. a 500 or network failure).

### WR-01: `verifyCodeErrorCode` failures other than `INVALID_CODE` show no feedback to the user

**Files modified:** `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx`
**Commit:** b0e5441
**Applied fix:** Added a second conditional rendering `t.errorGeneric` whenever `verifyCodeErrorCode` is truthy but not `'INVALID_CODE'` (covers `RATE_LIMITED`, `EMAIL_SEND_FAILED`, and `null` from unrecognized/network errors), mirroring the existing send-code path's generic-failure handling.

### WR-02: OTP input accepts non-numeric characters; only length is validated

**Files modified:** `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx`
**Commit:** 9bdddf2
**Applied fix:** Changed the code input's `onChange` handler to `setCode(e.target.value.replace(/\D/g, '').slice(0, 6))`, stripping non-digit characters and capping length at 6 on every keystroke/paste, instead of relying solely on the `pattern` attribute (which only affects native validation UI) and the submit-button length check.

### WR-03: Hardcoded, non-translated string in newly added code

**Files modified:** `src/features/whatsapp-device/i18n/translations.ts`, `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx`
**Commit:** 167338d
**Applied fix:** Added a `verifyButton` key (`'Confirmar código'` / `'Confirm code'`) to both locale dictionaries in `translations.ts`, and replaced the hardcoded `'Confirmar código'` literal in the verify-code submit button with `t.verifyButton`.

### WR-04: Stale `?retry_unlink=1` query param can trigger an unexpected auto-unlink later in the session

**Files modified:** `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx`
**Commit:** 62141b1
**Applied fix:** Restructured the retry effect so that once `isLoadingStatus` resolves and `retry_unlink=1` is present, the guard ref (`hasTriggeredRetryRef.current = true`) is set and `router.replace('/settings', ...)` runs unconditionally -- the `isLinked` check now only gates whether the modal opens and `unlink()` fires, not whether the one-shot guard/URL cleanup happens. This prevents a stale param from re-triggering an unguarded auto-unlink if the user re-links the device later in the same page session without a full reload.

## Skipped Issues

### WR-05: Frontend ships against an explicitly unconfirmed backend contract

**File:** `src/features/whatsapp-device/types/whatsapp-device.types.ts:51-60`, `src/features/whatsapp-device/services/whatsappDeviceApi.ts:89-106`
**Reason:** This finding flags a release-process risk (the endpoint paths and error-code/field names are DRAFT and unconfirmed against runmid-api's shipped handler), not a defect in the current frontend code. The recommended remediation -- confirm the exact contract with the backend team and add an integration/contract test -- requires coordination with the companion backend work and falls outside what a source-code fix in this repo can resolve. No test framework is configured in this project (per CLAUDE.md), so a contract test cannot be added as part of this fix pass either. Flagging for manual follow-up before this flow ships to production.
**Original issue:** The endpoint paths (`/api/v1/whatsapp/device/unlink/send-code`, `/unlink/verify-code`) and error-code/body-field names (`INVALID_CODE`, `EMAIL_SEND_FAILED`, `RATE_LIMITED`, `has_email`) are marked DRAFT by the authors, with an explicit note that this exact category of mismatch already happened once in Phase 21. If runmid-api ships with different names, every response will fail to match a recognized sentinel and combine with the CR-01/WR-01 failure modes (now fixed to surface a generic error, but still a silent-to-the-backend-team mismatch) to produce unexplained failures in production.

---

_Fixed: 2026-12-16T21:20:00Z_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
