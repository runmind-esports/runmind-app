# Fix: WhatsApp device linking defers to wa.me/QR flow (OTP deferred)

**Date:** 2026-12-15
**Scope:** `runmid-app` (this repo). Frontend-only — `runmid-api`'s device-proxy backend
(`internal/whatsappdevice/*`, including the `send-otp`/`verify-otp` endpoints) is left
untouched and dormant, for when Meta eligibility unlocks.

## What was wrong

Phase 21 (`whatsapp-device-settings-re-link-otp-flow`) shipped `WhatsAppDeviceCard.tsx` with a
phone-number-input + 6-digit-OTP-code-input flow for linking a new WhatsApp device from
Settings. This depends on chat-agent being able to send the OTP via a Meta WhatsApp
Authentication-category template. It turns out the production WhatsApp Business Account is NOT
currently eligible for Authentication-category templates — Meta gates this behind a
message-volume threshold the account hasn't reached yet. This is out of anyone's control right
now, so no user could ever successfully complete the send-code step in production.

## What changed (product decision)

DEFER the OTP-based linking UI entirely, and reuse the already-working `wa.me`/QR linking
mechanism (`src/features/whatsapp-cta/`, shipped in Phase 19, already used in onboarding's
`PlanilhaScreen` and the Settings "WhatsApp" tab) for the "link a new device" action in Settings
too. Both first-time linking and re-linking after an unlink now go through the same `wa.me`
flow — there is no in-app phone/code collection anymore.

1. **`components/WhatsAppDeviceCard.tsx`:**
   - NOT-LINKED state: replaced the phone `<input>` + "Enviar código" button + its
     RATE_LIMITED/DEVICE_ALREADY_LINKED error text with
     `<WhatsAppCTA variant="primary" showQR className="w-full" />` (same import path already
     used by `src/app/settings/page.tsx` and `PlanilhaScreen.tsx` — no duplicate component).
     Kept the same card wrapper (`p-4 rounded-2xl ... bg-background`) the OTP form previously
     used, for visual consistency with the LINKED state's card above it.
   - Removed the entire AWAITING-CODE return block (the 6-digit code input + verify/resend/
     change-number buttons) — linking now goes through `wa.me`, so there is no "awaiting code"
     state in this component anymore.
   - Removed the now-unused local `phone`/`code` `useState` pair.
   - Removed `pendingPhone`, `sendOtp`, `isSendingOtp`, `sendOtpErrorCode`, `verifyOtp`,
     `isVerifying`, `verifyErrorCode`, `cancelOtp` from the `useWhatsAppDevice()` destructure.
   - The LINKED state (unlink button + `UnlinkConfirmModal`) is untouched — that flow has no
     OTP dependency and already works; only its guard condition changed from
     `isLinked && !pendingPhone` to plain `isLinked`, since `pendingPhone` no longer exists.

2. **`hooks/useWhatsAppDevice.ts`:**
   - Removed the `pendingPhone` state, `sendOtpMutation`/`verifyOtpMutation`, and the
     `sendOtp`/`verifyOtp`/`cancelOtp` functions built on top of them.
   - `extractErrorCode` now only recognizes `REAUTH_REQUIRED` (the unlink-flow sentinel) —
     `RATE_LIMITED`/`DEVICE_ALREADY_LINKED`/`INVALID_OTP` were specific to the OTP send/verify
     calls and are no longer reachable from the UI.
   - The returned object no longer exposes any OTP-related fields; GET status and DELETE unlink
     (and the REAUTH_REQUIRED retry-unlink flow from
     `.planning/fixes/whatsapp-unlink-reauth-redesign.md`) are fully preserved.

3. **`services/whatsappDeviceApi.ts`:** removed the `sendOtp`/`verifyOtp` methods. `getDevice`
   and `unlink` are unchanged. Updated the module and `DeviceWireResponse` doc comments to stop
   referencing the now-unused verify-otp endpoint.

4. **`types/whatsapp-device.types.ts`:** removed `SendOtpPayload`/`VerifyOtpPayload`. Narrowed
   `WhatsAppDeviceErrorCode` from `'RATE_LIMITED' | 'DEVICE_ALREADY_LINKED' | 'INVALID_OTP' |
   'REAUTH_REQUIRED' | null` down to `'REAUTH_REQUIRED' | null` — the first three codes have no
   remaining call sites now that OTP send/verify are gone.

5. **`index.ts` barrel:** dropped the `SendOtpPayload`/`VerifyOtpPayload` type exports.

6. **`i18n/translations.ts`:** removed now-dead keys in both `ptBR` and `en`:
   `placeholderPhone`, `sendCodeButton`, `awaitingCodeDescription`, `placeholderCode`,
   `verifyButton`, `resendCode`, `changeNumber`, `errorRateLimited`, `errorDeviceAlreadyLinked`,
   `errorInvalidCode`. Also removed `labelPhone`/`labelCode`, which had already fallen out of use
   once the corresponding inputs were deleted (grep-confirmed zero references post-edit). No
   `errorInvalidPassword`-style leftover existed (that was already renamed to
   `errorReauthRequired` by the prior unlink-reauth fix). All remaining keys
   (`statusLinked`, `unlinkButton`, `linkedSincePrefix`, `modalTitle`, `modalDescription`,
   `confirmButton`, `cancelButton`, `reauthTitle`, `reauthGoogleButton`, `reauthStravaButton`,
   `loadingStatus`, `errorReauthRequired`, `errorGeneric`, `title`, `description`) are still
   referenced by `WhatsAppDeviceCard.tsx`, `UnlinkConfirmModal.tsx`, or
   `WhatsAppDeviceSection.tsx`.

7. **`components/WhatsAppDeviceSection.tsx` and `index.ts` barrel:** both grepped for references
   to the removed exports — neither imports `sendOtp`/`verifyOtp`/`pendingPhone` or the deleted
   payload types, so no further changes were needed there beyond the barrel's type-export list.

## Verification

- `grep -rn "sendOtp\|verifyOtp\|pendingPhone" src/features/whatsapp-device/` returns zero
  matches — fully removed, not just unreferenced-but-present.
- `grep -rn "sendOtp\|verifyOtp\|pendingPhone\|cancelOtp\|SendOtpPayload\|VerifyOtpPayload"` across
  the whole repo (outside this feature dir) also returned zero matches before this fix even
  started — confirming nothing else depended on the OTP plumbing being deleted.
- `npm run lint` — clean (only pre-existing, unrelated `<img>`-element warnings in other
  features).
- `npm run build` — compiles successfully, all routes (including `/settings`) generate.

## Why these design choices

- **Deleted rather than left dormant-in-frontend:** the task's own success criteria call for
  either full removal or an explicit documented reason to keep dormant plumbing. Since nothing
  else in this repo referenced the OTP symbols (confirmed via a repo-wide grep before editing),
  deleting them fully was strictly simpler than keeping dead mutations/types around with no
  caller — there was no plumbing worth preserving on the frontend side.
- **Backend proxy endpoints left alone:** `runmid-api`'s `send-otp`/`verify-otp` HTTP handlers
  are out of scope for this fix (frontend-only) and cost nothing to leave dormant — no urgency
  to remove them there, and doing so would require a separate, coordinated backend change when
  Meta eligibility unlocks.
- **Reused `WhatsAppCTA` directly instead of wrapping it:** the component already handles its
  own loading/error/QR states end-to-end (see `src/features/whatsapp-cta/components/
  WhatsAppCTA.tsx`), so no additional card-level logic was needed beyond the existing wrapper
  div kept for visual parity with the LINKED state.
