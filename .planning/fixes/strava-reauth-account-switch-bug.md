# Fix: Strava re-auth ghost-account switch bug

**Date:** 2026-12-16
**Scope:** `runmid-app` (this repo). Companion fix in the sibling `runmid-api` repo
(see `/Users/douglas.mesquita/Documents/runmid/runmid-api/.planning/fixes/strava-reauth-account-switch-bug.md`,
the authoritative backend contract for this change).

## The bug

`whatsapp-unlink-reauth-redesign.md` (this repo's prior fix) wired the WhatsApp-unlink
"Continuar com Strava" reauth retry through `stravaApi.login(code)` — the **blind login**
path (`POST /api/v1/auth/strava`) — by changing the callback page's branch condition from
`isLoggedIn` to `isLoggedIn && !pendingUnlink`. That was done at the time because the ATTACH
endpoint (`POST /api/v1/strava/token`, `stravaApi.exchangeCode`) never minted a fresh JWT, and
only a fresh `login_at`-bearing token can pass the unlink reauth gate.

The blind-login path resolves the user **only** by Strava `athlete_id`, with no email
fallback (Strava OAuth has no email field at all). For a user whose RunMind account was
created via Google and who never linked Strava, `athlete_id` is `NULL` on their row — so the
blind lookup finds nothing and **creates a brand-new, separate account**, then mints a login
JWT for *that* new account. The browser's stored session silently switches to this new, empty
account, which looks exactly like being logged out (bug report: *"desvincular o telefone
desloga do app"*).

## The fix

The sibling `runmid-api` fix closes the actual gap: `POST /api/v1/strava/token` (the
protected ATTACH endpoint, already used by "Conectar Strava" in Settings) now also mints and
returns a fresh `login_at`-bearing token pair (`accessToken`/`refreshToken`, both optional/
`omitempty` on the response). Since ATTACH ties Strava to the user from their **existing JWT
session** — zero blind lookup — it is immune to the ghost-account bug by construction, and now
it can fully replace the blind-login path for the reauth case too.

### Changes in this repo

1. **`src/features/strava/services/stravaApi.ts`** — `StravaTokenResponse` gained an optional
   `refreshToken?: string` field (the existing `accessToken: string` field already covers the
   new optional access token value for this endpoint, since it's always populated now). Matches
   the backend's `TokenResponse` DTO (`internal/strava/adapters/dto.go`), which has
   `AccessToken`/`RefreshToken` as `omitempty` — always populated by `ExchangeToken`, absent on
   the unrelated `GET /api/v1/strava/refresh` response that reuses the same DTO.

2. **`src/app/auth/strava/callback/page.tsx`**:
   - Reverted the branch condition from `isLoggedIn && !pendingUnlink` back to plain
     `isLoggedIn`. Any already-authenticated user — normal "Conectar Strava" from Settings OR
     a WhatsApp-unlink reauth retry — now goes through the ATTACH path
     (`stravaApi.exchangeCode`). Only a genuinely logged-out user goes through the LOGIN path
     (`stravaApi.login`).
   - Inside the ATTACH branch, after `stravaApi.exchangeCode(code)` succeeds: if the response
     includes `accessToken`/`refreshToken` (always true now), calls
     `tokenStorage.setTokens(accessToken, refreshToken, authApi.getUsername() || undefined)` to
     refresh the stored session with the fresh, `login_at`-bearing pair. Username is read via
     `authApi.getUsername()` (the already-authenticated user's cached username), not from the
     exchange response (which has no `user` field — unlike the LOGIN response).
   - Moved the `pendingUnlink` branch (clear sessionStorage flag, `router.replace('/settings?
     retry_unlink=1')`) into the ATTACH branch, after the token refresh. The normal
     "Conectar Strava" redirect (`router.push('/settings?strava=connected')`) is unchanged for
     the non-reauth case.
   - Replaced the stale "three flows, reauth MUST go through LOGIN not ATTACH" comment with a
     short explanation of the corrected two-flow design (ATTACH handles both the normal connect
     case and the reauth case uniformly, now that it also mints fresh tokens).
   - The LOGIN branch (`else`) is unchanged, including its own defensive `pendingUnlink` handling
     — kept as a fallback for the edge case where the stored session expires mid-OAuth-redirect
     (so `isLoggedIn` reads false by the time the callback fires even though the reauth was
     initiated from a logged-in state).

3. Verified via repo-wide grep that `exchangeCode`'s only other caller
   (`src/features/strava/hooks/useStrava.ts`, the Settings "Conectar Strava" mutation) only
   consumes the response to invalidate a status query — it doesn't destructure or depend on the
   exact field set, so widening the return type with new optional fields is non-breaking.

## Why these design choices

- **Revert to plain `isLoggedIn`, not a new third branch**: the original pre-redesign branch
  condition was actually correct; the bug was that ATTACH couldn't mint fresh tokens yet. Now
  that the backend gap is closed, the simplest fix is reverting to the original condition rather
  than carrying forward a `pendingUnlink`-aware branch split that's no longer needed to pick the
  right endpoint.
- **Read username from `authApi.getUsername()`, not the exchange response**: `exchangeCode`'s
  response shape has no `user` object (unlike `stravaApi.login`'s `StravaLoginResponse`), since
  the backend already knows who the user is from the JWT — there's nothing to return. The
  already-logged-in user's username is already cached in `tokenStorage` from their original
  login, so reusing it via `authApi.getUsername()` avoids a server round trip and matches the
  existing `setTokens` call pattern used elsewhere (e.g. `authApi.processGoogleCallback`).
