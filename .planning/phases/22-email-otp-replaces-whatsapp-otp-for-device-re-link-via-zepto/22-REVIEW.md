---
phase: 22-email-otp-replaces-whatsapp-otp-for-device-re-link-via-zepto
reviewed: 2026-12-16T21:11:37Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - src/features/whatsapp-device/types/whatsapp-device.types.ts
  - src/features/whatsapp-device/services/whatsappDeviceApi.ts
  - src/features/whatsapp-device/i18n/translations.ts
  - src/features/whatsapp-device/hooks/useWhatsAppDevice.ts
  - src/features/whatsapp-device/components/UnlinkConfirmModal.tsx
  - src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx
findings:
  critical: 1
  warning: 5
  info: 4
  total: 10
status: issues_found
---

# Phase 22: Code Review Report

**Reviewed:** 2026-12-16T21:11:37Z
**Depth:** standard
**Files Reviewed:** 6
**Status:** issues_found

## Summary

Reviewed the email-OTP unlink-reauth flow (types, service, i18n, hook, and the two components that drive the 6-state unlink modal). The new email-OTP state machine itself is reasonably well structured and the ref-guarding against duplicate auto-sends is sound. However, tracing the error-handling paths end-to-end surfaced a real correctness bug: the existing modal-closing logic treats "unrecognized error" the same as "success," which means an unlink request that fails for any reason other than `REAUTH_REQUIRED` will silently close the modal as if the unlink succeeded, even though the device remains linked. There are also several gaps introduced by this phase's new verify/send-code error handling (errors other than `INVALID_CODE` are swallowed with no user feedback), a missing input filter on the OTP field, a hardcoded (non-i18n) string in new code, and three now-dead translation keys left over from the Phase 22 refactor.

## Critical Issues

### CR-01: Unlink failures on unrecognized error codes are silently treated as success (modal auto-closes without unlinking)

**File:** `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx:39-45`

**Issue:** The effect that auto-closes the unlink modal is:

```tsx
const wasUnlinkingRef = useRef(false)
useEffect(() => {
  if (wasUnlinkingRef.current && !isUnlinking && unlinkErrorCode === null) {
    setIsUnlinkModalOpen(false)
  }
  wasUnlinkingRef.current = isUnlinking
}, [isUnlinking, unlinkErrorCode])
```

`unlinkErrorCode` comes from `extractErrorCode(unlinkMutation.error)` in `useWhatsAppDevice.ts:48-61`, which only recognizes `REAUTH_REQUIRED | INVALID_CODE | EMAIL_SEND_FAILED | RATE_LIMITED` and returns `null` for **every other error** (500s, network failures, timeouts, malformed bodies, or any sentinel code the backend adds later) -- not just for the "no error" (success) case.

Because `unlinkErrorCode === null` is true both when the mutation *succeeded* and when it *failed with an unrecognized error*, a transient 500 or network failure on `DELETE /api/v1/whatsapp/device` will cause this effect to close the modal exactly as if the unlink had worked. The device is **not** actually unlinked (the `onSuccess` callback that clears the query cache never ran), but the user sees the modal disappear with zero error message -- `t.errorGeneric` exists in the translation dictionary for precisely this case but is never wired up anywhere in the current flow (see IN-01).

**Fix:** Distinguish "succeeded" from "failed with an unrecognized error" using the mutation's own status flags instead of deriving success from `errorCode === null`:

```tsx
const wasUnlinkingRef = useRef(false)
useEffect(() => {
  if (wasUnlinkingRef.current && !isUnlinking && !unlinkMutation.isError) {
    setIsUnlinkModalOpen(false)
  }
  wasUnlinkingRef.current = isUnlinking
}, [isUnlinking, unlinkMutation.isError])
```

(This requires exposing `isError`/`isSuccess` -- or a dedicated `unlinkFailed` boolean -- from `useWhatsAppDevice`, since the hook currently only returns the derived `unlinkErrorCode`.) For the unrecognized-error case, render `t.errorGeneric` in the plain confirm step instead of silently closing.

## Warnings

### WR-01: `verifyCodeErrorCode` failures other than `INVALID_CODE` show no feedback to the user

**File:** `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx:220-222`

**Issue:** The only error UI for the code-verification step is:

```tsx
{verifyCodeErrorCode === 'INVALID_CODE' && (
  <p className="text-xs text-red-400 mt-1 mb-3">{t.errorInvalidCode}</p>
)}
```

`verifyCodeErrorCode` can also resolve to `'RATE_LIMITED'`, `'EMAIL_SEND_FAILED'` (if the backend reuses those sentinels for the verify endpoint), or `null` for any unrecognized/network error (see `extractErrorCode` in `useWhatsAppDevice.ts:48-61`). In every one of those cases, `isVerifyingCode` goes back to `false`, the submit button re-enables, and the input retains the (wrong) code -- but the user gets **no indication anything went wrong**. This is inconsistent with the send-code path (`sendCodeErrorCode`), which correctly treats *any* truthy error code as a generic failure (state E).

**Fix:** Mirror the send-code path -- show a generic error (or a dedicated "too many attempts" message for `RATE_LIMITED`) whenever `verifyCodeErrorCode` is truthy, not only for the exact literal `'INVALID_CODE'`:

```tsx
{verifyCodeErrorCode === 'INVALID_CODE' && (
  <p className="text-xs text-red-400 mt-1 mb-3">{t.errorInvalidCode}</p>
)}
{verifyCodeErrorCode && verifyCodeErrorCode !== 'INVALID_CODE' && (
  <p className="text-xs text-red-400 mt-1 mb-3">{t.errorGeneric}</p>
)}
```

### WR-02: OTP input accepts non-numeric characters; only length is validated

**File:** `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx:210-219, 227`

**Issue:** The code input is `type="text"` with `pattern="[0-9]*"` and `onChange={(e) => setCode(e.target.value)}` -- `pattern` only affects native form-validation UI, it does not filter keystrokes or paste content. The submit button is gated purely on `code.length !== 6`, so a 6-character non-numeric string (e.g. `"abcdef"`, or a value with whitespace from a sloppy paste) is accepted and sent to the backend, guaranteeing an avoidable `INVALID_CODE` round trip instead of being caught client-side.

**Fix:** Strip non-digits in the change handler:

```tsx
onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
```

### WR-03: Hardcoded, non-translated string in newly added code

**File:** `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx:231`

**Issue:** `{isVerifyingCode ? t.verifyingCodeLabel : 'Confirmar código'}` hardcodes Portuguese text directly in JSX, while every other label in this exact file (including the sibling ternary branch) goes through `getTranslations()`. This breaks the i18n convention this feature explicitly sets up for future locale support (see `getTranslations()`'s own JSDoc in `translations.ts:65-75`), and is new code added in this phase, not a pre-existing issue being carried forward.

**Fix:** Add a `verifyButton` (or similar) key to `translations.ts` for both locales and reference it instead of the literal string.

### WR-04: Stale `?retry_unlink=1` query param can trigger an unexpected auto-unlink later in the session

**File:** `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx:54-65`

**Issue:**

```tsx
useEffect(() => {
  if (hasTriggeredRetryRef.current) return
  if (searchParams.get('retry_unlink') !== '1') return
  if (isLoadingStatus) return
  if (!isLinked) return

  hasTriggeredRetryRef.current = true
  setIsUnlinkModalOpen(true)
  unlink()
  router.replace('/settings', { scroll: false })
}, [searchParams, isLoadingStatus, isLinked, unlink, router])
```

If the device query resolves with `isLinked === false` at the moment this effect runs (e.g. the device was unlinked from another tab/session while the OAuth redirect was in flight), the effect returns early via `if (!isLinked) return` **without** setting `hasTriggeredRetryRef.current` and **without** clearing the `retry_unlink` param from the URL. If the user later re-links the device in the same page session (without a full reload), the device-status query flips `isLinked` back to `true`, and this same effect re-evaluates (still unguarded, since it never set the ref) and fires `unlink()` + opens the modal automatically -- with no user interaction and no REAUTH_REQUIRED state ever triggered by the user on that render.

**Fix:** Clear the query param (and/or set the guard ref) on the early-return path too, e.g. run `router.replace('/settings', { scroll: false })` whenever the `retry_unlink` param is present and `isLoadingStatus` is false, regardless of `isLinked`.

### WR-05: Frontend ships against an explicitly unconfirmed backend contract

**File:** `src/features/whatsapp-device/types/whatsapp-device.types.ts:51-60`, `src/features/whatsapp-device/services/whatsappDeviceApi.ts:89-106`

**Issue:** The endpoint paths (`/api/v1/whatsapp/device/unlink/send-code`, `/unlink/verify-code`) and the error-code/body-field names (`INVALID_CODE`, `EMAIL_SEND_FAILED`, `RATE_LIMITED`, `has_email`) are marked DRAFT by the authors themselves, with an explicit note that this exact category of mismatch already happened once in Phase 21 (`INVALID_CODE`/`WRONG_PASSWORD` → `INVALID_OTP`/`INVALID_PASSWORD`). If runmid-api ships with different path(s)/field name(s), every response from these two endpoints will fail to match any recognized sentinel, fall through `extractErrorCode`/`extractHasEmail` to `null`/`true`, and combine with WR-01/CR-01 above to produce silent, unexplained failures in production rather than a clear error. This isn't a defect in this diff per se, but it is a real, called-out release risk that should block merge/deploy of the companion backend work until reconciled, and is worth flagging explicitly in this review rather than assuming the inline TODO-style comments alone will catch it before ship.

**Fix:** Before this flow goes to production, confirm the exact path and body shape against runmid-api's shipped handler and update the DRAFT literals/paths in lockstep (as the comments already call out), and add an integration/contract test (or at minimum a manual verification step in the phase's VERIFICATION.md) rather than relying on comments alone.

## Info

### IN-01: Dead/orphaned translation keys left over from the Phase 22 refactor

**File:** `src/features/whatsapp-device/i18n/translations.ts:16-18, 46-47` (and `:15, 45` for `loadingStatus`)

**Issue:** `errorReauthRequired`, `loadingStatus`, and `errorGeneric` (both `ptBR` and `en`) are no longer referenced anywhere in this feature. `errorReauthRequired` was the pre-Phase-22 generic re-auth message, now fully replaced by the `hasEmailOnFile`/state-machine branching in `UnlinkConfirmModal.tsx`. `loadingStatus` was never wired into `WhatsAppDeviceCard`'s loading skeleton (which renders a bare `animate-pulse` div with no text). `errorGeneric` is defined but never rendered (see CR-01, where it should be used).

**Fix:** Either wire `errorGeneric` into the generic-failure paths described in CR-01/WR-01, or remove it along with `errorReauthRequired`/`loadingStatus` if they're confirmed unused, so the translation dictionary doesn't accumulate dead entries.

### IN-02: Unguarded `new Date()` on a possibly-empty `linkedAt`

**File:** `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx:113`

**Issue:** `new Date(linkedAt ?? '').toLocaleDateString('pt-BR')` -- if the backend ever returns a falsy/empty `linked_at` while still returning a 200 (e.g. `linkedAt: ''`), `isLinked` is still `true` (derived from `!!status`, not from `linkedAt`), but `new Date('')` is an Invalid Date, and `toLocaleDateString` on an Invalid Date renders the literal string `"Invalid Date"` to the user.

**Fix:** Guard against empty/invalid dates, e.g. fall back to a placeholder string when `Number.isNaN(new Date(linkedAt ?? '').getTime())`.

### IN-03: `useEffect` dependency arrays include unmemoized function identities, making the dependency array ineffective

**File:** `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx:54-65, 74-82`

**Issue:** `unlink`, `sendCode`, and (per render) `router` are new closures created on every render of `useWhatsAppDevice()`/`useRouter()`. Listing them in the dependency arrays of the ref-guarded one-shot effects doesn't actually gate re-execution the way a dependency array normally implies -- the effects re-run on essentially every render, and correctness is preserved only because of the `hasTriggeredRetryRef`/`hasTriggeredSendCodeRef` guards doing the real work. This isn't currently causing a user-visible bug, but it's misleading to future maintainers who might reasonably assume the dependency array is meaningful here.

**Fix:** Either wrap `unlink`/`sendCode` in `useCallback` inside the hook, or add a comment noting that the deps array is cosmetic and the ref guard is the actual gate (some of the existing comments already hint at this, but not explicitly for this reason).

### IN-04: Cooldown timer recreates `setInterval` every tick instead of using one stable interval

**File:** `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx:80-84`

**Issue:**

```tsx
useEffect(() => {
  if (cooldown <= 0) return
  const interval = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000)
  return () => clearInterval(interval)
}, [cooldown])
```

Because the effect depends on `cooldown` itself, every tick tears down and recreates a new `setInterval`, rather than starting a single interval once (e.g. keyed off whether `cooldown > 0` transitioned from false to true) and letting it free-run via the functional updater. Functionally this still counts down correctly, but it's unnecessary churn for a simple countdown and slightly unusual relative to the "single stable interval" pattern most codebases use for this.

**Fix:** Key the effect off a boolean (`cooldown > 0`) rather than the numeric value itself, so the interval is created once per cooldown run:

```tsx
useEffect(() => {
  if (cooldown <= 0) return
  const interval = setInterval(() => setCooldown((s) => (s <= 1 ? 0 : s - 1)), 1000)
  return () => clearInterval(interval)
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [cooldown > 0])
```

---

_Reviewed: 2026-12-16T21:11:37Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
