# External Integrations

**Analysis Date:** 2026-12-26

This app (`runmind-app`) is a pure frontend: it has no database of its own and talks to everything — auth, activities, chat/AI, payments, admin — through sibling backend services over HTTP. Those backends (`runmid-api`, `cara-cracha`, `runmind-chat-agent`, backoffice) are separate repositories and out of scope for this document; only the client-side integration points inside this repo are described here.

## HTTP Client Architecture

All backend communication goes through five axios instances defined in `src/shared/lib/apiClient.ts`:

| Client | Env Var | Backend | Auth header | 401 handling |
|--------|---------|---------|--------------|---------------|
| `apiClient` | `NEXT_PUBLIC_API_URL` | General API | Bearer JWT (`runmind_access_token`) | Refresh via `authApiClient.post('/api/auth/refresh')`, redirect to `/login` on failure |
| `authApiClient` | `NEXT_PUBLIC_AUTH_API_URL` | Auth service ("cara-cracha") | Bearer JWT | N/A (used as the refresh endpoint itself) |
| `runmidApiClient` | `NEXT_PUBLIC_RUNMID_API_URL` | Main RunMid backend (Strava/Garmin/Google Health/WhatsApp/subscriptions/promo codes/activities) | Bearer JWT | Same refresh flow, with a carve-out: `REAUTH_REQUIRED` error code (from `DELETE /api/v1/whatsapp/device`) skips refresh and rejects immediately — refreshed tokens never carry the `login_at` fresh-login claim this gate needs |
| `chatApiClient` | `NEXT_PUBLIC_CHAT_API_URL` | Chat/AI agent service | Bearer JWT | No auto-redirect; auth state managed by `useAuth` hook instead |
| `backofficeApiClient` | `NEXT_PUBLIC_BACKOFFICE_API_URL` | Backoffice (mana analytics, configs) | Bearer JWT (same consumer token) | No auto-redirect |
| `portalApiClient` | `NEXT_PUBLIC_RUNMID_API_URL` | Same RunMid backend, portal/admin routes | Bearer JWT, separate token key (`runmind_portal_access_token`) | On 401/403, clears portal token and redirects to `/portal/login` (no refresh flow — portal tokens are long-lived, 7 days) |

Token storage (`tokenStorage` / `portalTokenStorage` in `apiClient.ts`) is `localStorage`-based and deliberately keeps the consumer identity space (`runmind_access_token`, `runmind_refresh_token`, `runmind_username`) and the portal/admin identity space (`runmind_portal_access_token`) non-overlapping, since portal accounts live in a completely different auth domain within `runmid-api`.

## APIs & External Services

**Activity tracking:**
- **Strava** - OAuth2 connection + direct browser-to-Strava API calls for activity data
  - OAuth: `src/features/strava/utils/oauth.ts` builds the authorize URL (`https://www.strava.com/oauth/authorize`), scope `read,activity:read_all`, state stored in `localStorage` (`strava_oauth_state`) for CSRF validation
  - Client ID: `NEXT_PUBLIC_STRAVA_CLIENT_ID`
  - Token exchange: handled server-side by `runmid-api` (`GET /api/v1/strava/access-token`, `POST /api/v1/strava/token`) — this app never sees the Strava client secret
  - Data fetch: `src/features/strava/services/stravaActivitiesApi.ts` calls `https://www.strava.com/api/v3` directly from the browser using a short-lived access token obtained from `runmid-api`
  - Callback: `src/app/auth/strava/callback/page.tsx`

- **Garmin Connect** - OAuth2 + PKCE, used both to attach a device (ATTACH flow) and as a primary login method (LOGIN flow)
  - OAuth: `src/features/garmin/utils/*.ts` builds the authorize URL (`https://connect.garmin.com/oauth2Confirm`) with SHA-256 PKCE `code_challenge`, state + verifier stored in `localStorage` (`garmin_oauth_state`, `garmin_code_verifier`)
  - Client ID: `NEXT_PUBLIC_GARMIN_CLIENT_ID`
  - Token exchange: `runmid-api` — `POST /api/v1/garmin/token` (attach, requires existing session) and `POST /api/v1/auth/garmin` (login, issues a fresh JWT pair)
  - Service: `src/features/garmin/services/garminApi.ts` (status/disconnect also proxied through `runmid-api`)
  - Callback route: `src/app/auth/garmin/`

- **Google Health** - OAuth2, server-brokered (no direct browser calls to Google)
  - Flow: `src/features/google-health/services/googleHealthApi.ts` — app requests an auth URL from `runmid-api` (`GET /api/v1/googlehealth/auth-url`), redirects the user, then exchanges `code`/`state` via `POST /api/v1/googlehealth/token`
  - Status/disconnect: `GET /api/v1/googlehealth/status`, `DELETE /api/v1/googlehealth/disconnect`
  - Feature-flagged on: `GOOGLE_INTEGRATION_ENABLED` in `src/shared/config/featureFlags.ts`
  - Callback route: `src/app/auth/google/`

**Messaging:**
- **WhatsApp** (via Meta Business Platform, brokered entirely by `runmid-api`/`runmind-chat-agent`; no WhatsApp SDK in this repo)
  - Device linking: `src/features/whatsapp-cta/services/whatsappCtaApi.ts` — `POST /api/v1/whatsapp/init-token`, then the app builds a `wa.me/{number}?text=runmid-init-{token}` deep link and renders it as a QR code (`src/features/whatsapp-cta/components/WhatsAppQR.tsx`, using `qrcode.react`). Chosen deliberately over the dormant OTP flow because "the production WABA isn't yet eligible for Meta Authentication-category templates" (see code comment in `src/features/whatsapp-device/services/whatsappDeviceApi.ts`).
  - Device status/unlink: `src/features/whatsapp-device/services/whatsappDeviceApi.ts` — `GET /api/v1/whatsapp/device`, `DELETE /api/v1/whatsapp/device` (unlink gated by backend re-auth freshness — `401 REAUTH_REQUIRED` if the JWT wasn't minted by a real recent interactive login; handled by `useWhatsAppDevice` sending the user through a fresh OAuth login and retrying)
  - Send-OTP/verify-OTP endpoints still exist on `runmid-api` but are no longer called from this app (dormant)

**Authentication/Identity (primary login):**
- **Google OAuth** - `src/features/auth/services/authApi.ts` — `getGoogleAuthUrl()` calls `GET /api/v1/auth/google` on `runmid-api`; the backend performs the actual OAuth exchange and returns `accessToken`/`refreshToken`/`userId`/`username` to the callback page, which stores them via `tokenStorage`
- **Garmin login** - alternate primary-login path, see Garmin above (`POST /api/v1/auth/garmin`)
- **Strava** - connect-only (not currently used as a primary login path in the code reviewed)
- No password-based auth exists in this app — confirmed by code (no login/password form logic beyond OAuth flows) and by project history (RunMind has no password auth; Google/Strava/Garmin OAuth only)
- JWTs are decoded client-side (`decodeJwtPayload` in `authApi.ts` and `portalAuthApi.ts`) to extract `sub`/`username`/`email`/`exp`/`role` — no signature verification happens client-side (expected, since the browser cannot hold the signing secret; verification is the backend's job)

**Payments/Subscriptions:**
- Checkout/billing-portal/plan/tier endpoints proxied through `runmid-api` (`src/features/subscription/services/subscriptionApi.ts`): `GET /api/v1/subscription/plans`, `POST /api/v1/subscription/checkout`, `POST /api/v1/subscription/portal`, `GET /api/v1/subscriptions/user/me/tier`
- The `checkout`/`portal` naming and shape strongly suggest a Stripe Checkout + Stripe Customer Portal integration on the backend, but no Stripe SDK, publishable key, or direct Stripe call exists in this repo — this app only ever talks to `runmid-api`
- Promo codes: `src/features/promoCode/services/promoCodeApi.ts` — `POST /api/v1/promo-codes/validate`, `POST /api/v1/promo-codes/pending`

**Admin/Internal:**
- Portal (admin) login and session: `src/features/portal-auth/services/portalAuthApi.ts` — `POST /api/v1/portal/auth/login` against `runmid-api`, separate long-lived token, role extracted from JWT (`admin`/`trainer` etc. per `/portal` route groups)
- Portal sub-features (`portal-accounts`, `portal-coaching`, `portal-events`, `portal-promo-codes`, `portal-trainer`, `portal-waitlist`) all go through `portalApiClient` against the same `runmid-api` backend — no separate admin backend

## Data Storage

**Databases:**
- None directly - this is a frontend-only app with no ORM, no DB client, no direct database connection. All persistence lives in the backend services (`runmid-api`, `cara-cracha`, `runmind-chat-agent`).

**File Storage:**
- Local filesystem only (static assets in `public/`) - no cloud storage SDK (S3/GCS/Cloudinary) detected in this repo

**Caching:**
- `@tanstack/react-query` in-memory client cache only (`staleTime: 60s`, see `src/shared/providers/QueryProvider.tsx`) - no server-side cache, no Redis

**Client-side persistence:**
- `localStorage` - JWT tokens (`runmind_access_token`, `runmind_refresh_token`, `runmind_username`, `runmind_portal_access_token`), theme preference (`runmind-theme`), OAuth state/PKCE values (`strava_oauth_state`, `garmin_oauth_state`, `garmin_code_verifier`), and pending-action flags (`WHATSAPP_PENDING_UNLINK_KEY`, `ACCOUNT_DELETE_PENDING_KEY`)

## Authentication & Identity

**Auth Provider:**
- Custom - no Auth0/Clerk/Firebase Auth/NextAuth. Auth is fully custom-built against `runmid-api`/`cara-cracha`, using Google, Garmin, and Strava as identity sources and JWTs (access + refresh) as the session mechanism.
- Two independent session spaces in this app: consumer (`tokenStorage`) and portal/admin (`portalTokenStorage`), never sharing storage keys.

## Monitoring & Observability

**Error Tracking:**
- None - no Sentry, Bugsnag, or similar error-tracking SDK detected

**Logs:**
- `console.error` only, no structured logging library, no server-side log aggregation configured in this repo

**Analytics:**
- None detected - no Google Analytics, gtag, PostHog, Mixpanel, Amplitude, or Segment SDK found in `src/`

## CI/CD & Deployment

**Hosting:**
- Google Cloud Run, `us-central1`, project `runmind-483617`, service `runmind-app`

**CI Pipeline — two intentionally coexisting, independent paths (confirmed in team memory as both legitimate, not a leftover/active pair):**
1. `.github/workflows/deploy.yml` - GitHub Actions. Triggers on push to `main` (excluding `.planning/**`, `*.md`, `.claude/**`). Runs `npm run lint` as a gate, authenticates to GCP via `secrets.GCP_SA_KEY`, builds Docker image with 6 build-args (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_AUTH_API_URL`, `NEXT_PUBLIC_RUNMID_API_URL`, `NEXT_PUBLIC_STRAVA_CLIENT_ID`, `NEXT_PUBLIC_CHAT_API_URL`, `NEXT_PUBLIC_BACKOFFICE_API_URL`), pushes to `gcr.io/runmind-483617/runmind-app`, deploys via `google-github-actions/deploy-cloudrun@v2`
2. `cloudbuild.yaml` + `scripts/deploy.sh prod` - manual path. `scripts/deploy.sh` builds the Docker image locally (not via Cloud Build, changed recently for faster repeat deploys) and pushes/deploys via `gcloud run deploy` directly; `cloudbuild.yaml` is an alternate Cloud-Build-driven definition with 4 build-args. Neither path runs lint.
- **Known discrepancy between the two paths** (flagged in team memory as a live bug, not an intended practice): `cloudbuild.yaml` bakes `NEXT_PUBLIC_STRAVA_CLIENT_ID=263776`; `scripts/deploy.sh` bakes `PROD_STRAVA_CLIENT_ID="165299"` — the two manual-path definitions disagree with each other on which Strava client ID is production. Independent of this: `scripts/deploy.sh`'s `PROD_AUTH_API_URL`/`PROD_CHAT_API_URL` point at `southamerica-east1`, while the GitHub Actions path and `cloudbuild.yaml` assume `us-central1` for those same services — worth verifying before trusting either manual script's URLs as current.

**Environments:**
- Production only - no staging/homologation Cloud Run service in either deploy path

## Webhooks & Callbacks

**Incoming (browser-side OAuth redirect targets, not server webhooks):**
- `/auth/strava/callback` - Strava OAuth redirect (`src/app/auth/strava/callback/page.tsx`)
- `/auth/garmin/` - Garmin OAuth (PKCE) redirect
- `/auth/google/` - Google OAuth redirect

**Outgoing:**
- None from this app directly - any true server-to-server webhooks (e.g. Stripe payment webhooks, WhatsApp Business webhooks) would terminate on the backend services, not on this frontend

---

*Integration audit: 2026-12-26*
