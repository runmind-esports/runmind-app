# Fix: WhatsApp device unlink re-auth redesign (password -> fresh OAuth login)

**Date:** 2026-12-15
**Scope:** `runmid-app` (this repo). Companion fix in the sibling `runmid-api` repo
(see `/Users/douglas.mesquita/Documents/runmid/runmid-api/.planning/fixes/whatsapp-unlink-reauth-redesign.md`,
the authoritative backend contract for this change).

## What was wrong

Phase 21 (`whatsapp-device-settings-re-link-otp-flow`) shipped `UnlinkConfirmModal.tsx` with a
password input, calling `DELETE /api/v1/whatsapp/device` with `{ password }`. RunMind has no
password authentication at all — `src/app/(auth)/login/page.tsx` is 100% Google/Strava OAuth,
with no password field anywhere in the app. No user could ever successfully unlink their
WhatsApp device through this modal.

## What changed

The backend (see companion doc) replaced password re-auth with a freshness check on the JWT's
`login_at` claim: a `401 {"error":"re-authentication required","code":"REAUTH_REQUIRED"}` means
the current token was not minted by a real, recent (< 5 min) interactive OAuth login — e.g. it
came from the silent refresh flow. This repo's fix threads that contract end-to-end:

1. **`services/whatsappDeviceApi.ts`** — `unlink()` now takes no arguments and sends no request
   body. `DELETE /api/v1/whatsapp/device` with an empty body is sufficient; the backend no
   longer reads anything from it.

2. **`types/whatsapp-device.types.ts`** — removed the `UnlinkPayload` shape entirely. Renamed
   `WhatsAppDeviceErrorCode`'s `INVALID_PASSWORD` member to `REAUTH_REQUIRED` (smaller diff than
   adding a parallel code, since the old meaning no longer exists anywhere in this product).

3. **`hooks/useWhatsAppDevice.ts`** — `unlink` mutation now takes no parameter. Added:
   - `reauthWithGoogle` / `reauthWithStrava`: set a `WHATSAPP_PENDING_UNLINK_KEY` sessionStorage
     flag, then call the existing `useAuth().loginWithGoogle` / `loginWithStrava` full-page OAuth
     redirects. The hook does **not** auto-pick a provider on `REAUTH_REQUIRED` — RunMind has no
     stored "preferred login provider" per user, so the UI always lets the person choose.
   - `cancelUnlink`: resets the mutation's error state when the modal is closed, so reopening it
     later starts back at the plain confirm step instead of jumping straight to the reauth step.

4. **`components/UnlinkConfirmModal.tsx`** — removed the password input. Two-step UI in the same
   modal:
   - Step 1 (default): "Tem certeza que deseja desvincular este número?" with Confirm/Cancel.
     Confirm calls `unlink()` directly — no credentials collected up front.
   - Step 2 (shown when `errorCode === 'REAUTH_REQUIRED'`): "Confirme sua identidade" with
     "Continuar com Google" (gated behind the existing `GOOGLE_INTEGRATION_ENABLED` flag, for
     consistency with the rest of the app currently hiding Google login) and "Continuar com
     Strava" buttons, each triggering the respective reauth redirect.

5. **OAuth callback pages — additive "pending unlink" branch:**
   - `src/app/auth/google/callback/page.tsx`: after processing the login tokens, checks
     `sessionStorage.getItem(WHATSAPP_PENDING_UNLINK_KEY) === '1'`. If set, clears it and routes
     to `/settings?retry_unlink=1` instead of the normal onboarding/chat destination. The normal
     login redirect is unchanged and only runs when the flag is absent.
   - `src/app/auth/strava/callback/page.tsx`: this callback already branched between an ATTACH
     flow (`stravaApi.exchangeCode`, used when the user is already logged in — e.g. connecting
     Strava from Settings) and a LOGIN flow (`stravaApi.login`, used when logged out). **Critical
     finding:** the ATTACH flow never mints a new JWT at all — only the LOGIN flow produces a
     fresh token carrying the backend's `login_at` claim. Since a WhatsApp-unlink reauth always
     starts from an already-logged-in session, the original `isLoggedIn` check alone would have
     routed every Strava reauth attempt into ATTACH and never actually re-authenticated. Fixed by
     changing the branch condition to `isLoggedIn && !pendingUnlink`, so a pending-unlink retry
     forces the LOGIN code path (and thus a fresh `login_at`-bearing token) even though the user
     is technically still logged in. The normal ATTACH and LOGIN behaviors are unchanged for
     every case where `pendingUnlink` is false.

6. **`src/app/settings/page.tsx`** — added a check alongside the existing `subscription` query
   param handling: `retry_unlink=1` now also switches the active tab to `integrations` (the tab
   that hosts `WhatsAppDeviceSection`), since the default tab is `whatsapp`, not `integrations`.
   Without this, the card that performs the auto-retry would never mount.

7. **`components/WhatsAppDeviceCard.tsx`** — new effect, guarded by a ref so it fires at most
   once per mount: when `?retry_unlink=1` is present and the device status has finished loading
   and is still linked, it opens the unlink modal, calls `unlink()` immediately (now running with
   the freshly-minted JWT), and strips the query param via `router.replace`.

8. **`i18n/translations.ts`** — removed `passwordLabel` / `passwordPlaceholder` /
   `errorWrongPassword` (ptBR + en). Added `reauthTitle`, `reauthGoogleButton`,
   `reauthStravaButton`, `errorReauthRequired`, and updated `modalTitle` / `modalDescription` /
   `confirmButton` for the new plain-confirmation step 1 copy.

9. **`index.ts` barrel** — removed the now-deleted `UnlinkPayload` type export; added
   `WHATSAPP_PENDING_UNLINK_KEY` export so the OAuth callback pages can import the shared
   sessionStorage key instead of duplicating the string literal.

## Why these design choices

- **Renamed `INVALID_PASSWORD` to `REAUTH_REQUIRED`** rather than keeping both: the old value
  had zero remaining call sites once the password flow was deleted, so keeping it around would
  just be dead code inviting confusion.
- **Google flag gating in the reauth step**: `GOOGLE_INTEGRATION_ENABLED` is already `false`
  app-wide (`src/shared/config/featureFlags.ts`), hiding the Google button on `/login`. Showing
  it only in this one modal while hiding it everywhere else would be an inconsistent, confusing
  surface — so the same flag now gates it here too.
- **No silent provider auto-selection**: RunMind's user domain has no "which OAuth provider does
  this person use" field (confirmed — neither `UserProfile` nor the JWT claims carry one), so
  guessing would be a correctness bug for any user who originally signed up via the other
  provider. The person always picks explicitly.
- **sessionStorage, not a URL param carried through OAuth**: Google/Strava's own OAuth redirect
  URIs are fixed registered callback URLs that we don't control the query string shape of past
  what each provider itself appends (`code`, `state`, or the backend's own `accessToken`/
  `refreshToken` params for Google). sessionStorage survives the round-trip without needing to
  smuggle extra state through the OAuth provider.
