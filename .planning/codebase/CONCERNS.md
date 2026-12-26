# Codebase Concerns

**Analysis Date:** 2026-12-26

## Tech Debt

**Token-refresh logic duplicated across axios clients:**
- Issue: The 401-refresh interceptor (queue, `isRefreshing` flag, retry original request, call `authApiClient.post('/api/auth/refresh', ...)`) is copy-pasted almost verbatim between `apiClient` and `runmidApiClient` in `src/shared/lib/apiClient.ts` (lines ~60-145 and ~175-245). `chatApiClient` and `backofficeApiClient` deliberately skip refresh entirely (comment: "Auth state is managed by useAuth hook" / "no auth redirect"), and `portalApiClient` has yet a third, simpler pattern (clear token + redirect, no refresh at all, because portal tokens are long-lived).
- Files: `src/shared/lib/apiClient.ts` (354 lines, 5 separate axios instances)
- Impact: A fix to the refresh/retry logic (e.g. the `REAUTH_REQUIRED` carve-out already added to `runmidApiClient`, see inline comment at line ~190) has to be remembered and re-applied to `apiClient` independently — it was not. If `apiClient` ever calls an endpoint that returns `REAUTH_REQUIRED`, it will force-logout the user instead of deferring to the caller, reproducing the exact bug class the comment describes.
- Fix approach: Extract a single `createAuthenticatedClient(baseURL, { refresh: boolean })` factory (or a shared interceptor function parameterized by client) so the refresh/retry/queue logic and the `REAUTH_REQUIRED` bypass live in one place.

**Raw `fetch()` bypasses the shared Strava-token-fetch, no caching:**
- Issue: `stravaActivitiesApi.ts`'s `stravaFetch()` helper calls `getStravaToken()` (a `runmidApiClient.get('/api/v1/strava/access-token')` round trip) on **every single Strava API call**, with no in-memory caching or request de-duplication.
- Files: `src/features/strava/services/stravaActivitiesApi.ts` (lines 14-40)
- Impact: Loading a screen that fires several Strava calls concurrently (e.g. activities list + athlete stats) issues one backend round trip per call just to fetch the same access token, doubling network latency and backend load for no functional benefit.
- Fix approach: Cache the token in memory for its lifetime (or at least de-duplicate concurrent in-flight token requests with a shared promise) inside `stravaActivitiesApi.ts`.

**Dead build-arg plumbing in both deploy paths:**
- Issue: `Dockerfile` has no `ARG`/`ENV` declarations for any `NEXT_PUBLIC_*` variable — its own comment (lines 6-12) explains that the previous ARG/ENV chain was deliberately removed because it silently clobbered values to `""` when building without `--build-arg` flags (e.g. `gcloud run deploy --source=.`). `.env.production` (committed, public values only) is now the sole source of truth that `next build` reads automatically. However, both `cloudbuild.yaml` (5 `--build-arg` flags) and `.github/workflows/deploy.yml` (6 `--build-arg` flags, including `NEXT_PUBLIC_BACKOFFICE_API_URL`) still pass build-args to `docker build` as if the old ARG/ENV chain still existed.
- Files: `Dockerfile`, `cloudbuild.yaml`, `.github/workflows/deploy.yml`
- Impact: These build-args are now no-ops (Docker build-args with no matching `ARG` in the Dockerfile are simply ignored/unconsumed) — the values baked into the production image come entirely from the committed `.env.production`, not from either CI file. This makes the team-flagged "Strava client ID mismatch between `cloudbuild.yaml` (`263776`) and `scripts/deploy.sh` (`165299`)" a red herring: **neither value is actually used** at build time for the image that matters; the real production value lives only in `.env.production`. Anyone "fixing" the mismatch by editing `cloudbuild.yaml` or `deploy.yml` will see no effect and may be confused when behavior doesn't change.
- Fix approach: Delete the unused `--build-arg` flags from `cloudbuild.yaml` and `.github/workflows/deploy.yml` (or add a comment pointing at `.env.production` as the real source of truth), and verify/correct the actual `NEXT_PUBLIC_STRAVA_CLIENT_ID` value only in `.env.production`.

**AI-tool skill directories duplicated across four tool roots:**
- Issue: `.claude/skills/`, `.agents/skills/`, `.junie/skills/`, and `.qwen/skills/` all carry their own copies of the same Stripe skill set (`stripe-best-practices`, `stripe-directory`, `stripe-projects`, `upgrade-stripe`), despite the project having no Stripe integration in `src/` (Stripe only appears in legal copy and promo-code admin UI text, not as an SDK dependency — confirmed absent from `package.json`).
- Files: `.claude/skills/`, `.agents/skills/`, `.junie/skills/`, `.qwen/skills/`
- Impact: Repo bloat and multiple copies to keep in sync if these skills are ever edited; no functional runtime impact.
- Fix approach: Consolidate to a single tool-agnostic skills root if the project's tooling supports it, or confirm which AI tools are actually in active use and drop the rest.

## Known Bugs

**None currently open in `.planning/fixes/`** — the three documented fixes (`strava-reauth-account-switch-bug.md`, `device-link-uses-wame-flow.md`, `whatsapp-unlink-reauth-redesign.md`) are all resolved and describe completed work, not open issues. They are useful history for two fragile areas documented below (Strava reauth branching, WhatsApp device linking).

**Google authentication repeatedly toggled on/off via source edits:**
- Symptoms: Commit history shows `feat(auth): disable direct /login access on production domain` → `feat(landing): hide login behind host check, keep it on canary/staging` → `fix(landing): swap Google for Garmin in login modal` → later (per `.planning/quick/261217-iot-reativar-o-login-integra-o-google-no-run`) Google login being re-enabled, and the most recent commit (`14f403d`) disables the Google Health connect button again.
- Files: `src/features/landing/components/LandingPage.tsx` (host-based check, see `// waitlist-only -- true everywhere else` comment), `src/features/auth/hooks/useAuth.ts`, chat welcome screen code touched by `14f403d`
- Trigger: Any change to login-provider availability currently requires a source edit + deploy rather than a config/flag flip.
- Workaround: None — this is the working pattern today. Flagged because each toggle is a source-code change tracked only by commit history, with no single place that shows "what's currently enabled where."

## Security Considerations

**JWT access/refresh tokens stored in `localStorage`:**
- Risk: `tokenStorage` (consumer auth), `portalTokenStorage` (admin/trainer portal), and the Strava/Garmin OAuth state are all persisted in `localStorage` (`src/shared/lib/apiClient.ts`). Unlike `httpOnly` cookies, `localStorage` is readable by any JavaScript running on the page, so a successful XSS anywhere in the app (including third-party scripts) can exfiltrate long-lived refresh tokens, not just the current session.
- Files: `src/shared/lib/apiClient.ts` (`tokenStorage`, `portalTokenStorage`)
- Current mitigation: None specific to token storage. The app does limit `dangerouslySetInnerHTML` usage (see next item) and the portal is a low-traffic internal tool, but there is no CSP header configured in `next.config.js`.
- Recommendations: Consider migrating to `httpOnly` cookies for refresh tokens (requires backend cookie support) or at minimum add a Content-Security-Policy header in `next.config.js`'s `headers()` function to reduce the blast radius of any future XSS.

**Portal (admin/trainer) route protection is client-side only, no Next.js middleware:**
- Risk: There is no `middleware.ts` anywhere in the repo. Every `/portal/*` route group guards access only inside a `'use client'` layout (`src/app/portal/(admin)/layout.tsx`, `src/app/portal/trainer/layout.tsx`) via a `useEffect` that checks `isAuthenticated`/`role` — derived from **unverified** client-side JWT payload decoding (`portalAuthApi.getRole()` in `src/features/portal-auth/services/portalAuthApi.ts` calls `decodeJwtPayload()`, a base64 decode with no signature check).
- Files: `src/app/portal/(admin)/layout.tsx`, `src/app/portal/trainer/layout.tsx`, `src/features/portal-auth/services/portalAuthApi.ts`
- Current mitigation: Actual data access is still gated server-side — every portal API call goes through `portalApiClient`, which the backend presumably validates and which redirects to `/portal/login` on a 401/403. The client-side role check is UX-only (controls which layout/nav renders), not a real authorization boundary, so this is lower severity than it first appears. This repo handles trainer-portal data that is coaching/health-adjacent (per `.claude/CLAUDE.md` memory on Joelson/trainer feature), making even a UX-layer leak (e.g. briefly rendering admin nav labels or cached list data before a 403) worth closing.
- Recommendations: Add Next.js `middleware.ts` matching `/portal/:path*` that checks for presence of the portal token and role claim before the page renders, to eliminate the brief flash-of-protected-UI and to not rely on a single client component's `useEffect` firing before any data fetch starts.

**`dangerouslySetInnerHTML` used in three runtime-content contexts:**
- Risk: `src/features/chat/components/MessageBubble.tsx` (line ~140) renders assistant chat content via `dangerouslySetInnerHTML` whenever `hasRichContent()` detects a `<...>` substring or `**bold**` markdown — this content ultimately originates from the chat-agent backend's response, including tool results (e.g. YouTube video titles). `src/features/auth/components/AuthLayout.tsx` (line ~161) renders `testimonial.text` the same way, but testimonials are hardcoded in `LoginPage.tsx`, not user/backend-controlled, so that one is low risk.
- Files: `src/features/chat/components/MessageBubble.tsx`, `src/features/chat/hooks/useChat.ts` (`escapeHtml`, `isSafeYoutubeUrl`, `isSafeYoutubeThumbnailUrl` — the existing defenses), `src/features/auth/components/AuthLayout.tsx`
- Current mitigation: `useChat.ts` already HTML-escapes text fields pulled from tool results and validates YouTube URLs/thumbnails against an allowlist of hostnames before embedding them (documented inline as "defense-in-depth"). `markdownToHtml()` in `MessageBubble.tsx` only escapes `**`/`*`/`\n`, assuming the raw backend `content` string is otherwise safe (no general HTML sanitization library, e.g. DOMPurify, is used anywhere in the codebase — confirmed absent from `package.json`).
- Recommendations: If the chat-agent backend's output format ever allows free-form HTML beyond youtube/bold/italic blocks, add a proper sanitizer (e.g. DOMPurify) at the `MessageBubble` boundary rather than relying solely on backend-side escaping discipline staying correct.

**`NEXT_PUBLIC_*` secrets are compile-time-embedded and world-readable — expected but worth noting:**
- Risk: All `NEXT_PUBLIC_*` values (Strava/Garmin OAuth client IDs, API base URLs) are baked into the client bundle at build time via `.env.production`, which is intentionally committed (per `.gitignore`'s own comment: "it must only ever hold public values, never a secret"). This is correct Next.js practice, not a bug, but it means any future contributor adding a genuinely secret value to `.env.production` by mistake would ship it to every browser.
- Files: `.env.production` (existence noted only; contents not read per this analysis's data-handling policy)
- Current mitigation: The `.gitignore` comment itself documents the constraint.
- Recommendations: Keep enforcing via code review that only OAuth client IDs and public API URLs ever land in `.env.production`.

## Performance Bottlenecks

**`images.unoptimized: true` disables Next.js image optimization app-wide:**
- Problem: Every `next/image` usage across the app (chat attachments, onboarding assets, landing page images) skips Next's automatic resizing/format-conversion/lazy-loading optimizations.
- Files: `next.config.js` (`images: { unoptimized: true }`)
- Cause: Chosen deliberately for static-export/Docker-standalone compatibility (per `CLAUDE.md`: "Images: unoptimized (for static export compatibility)"), not an oversight.
- Improvement path: If image-heavy pages (landing page hero/testimonials) show real LCP issues, consider a dedicated image CDN (e.g. Cloudinary, imgix) referenced by `remotePatterns`, which works even with `unoptimized: true` disabled, rather than continuing to rely on raw `<img>` + unoptimized `next/image`.

**Ten `<img>` elements instead of `next/image`, flagged by the project's own linter:**
- Problem: `npm run lint` currently emits 6 distinct `@next/next/no-img-element` warnings (not errors — they don't fail CI) across `src/app/auth/garmin/callback/page.tsx`, `src/app/auth/google/callback/page.tsx`, `src/app/auth/strava/callback/page.tsx`, `src/features/auth/components/AuthLayout.tsx`, `src/features/onboarding/components/WelcomeStep.tsx`, and `src/features/training/components/TrainingHeader.tsx`, plus 4 more instances in landing components where the warning is pre-emptively suppressed via `eslint-disable-next-line @next/next/no-img-element` (`AboutSection.tsx`, `ConversationSection.tsx`, `HeroSection.tsx`, `LandingHeader.tsx`, `EventsTable.tsx`, `EventCard.tsx`).
- Files: see list above
- Cause: `unoptimized: true` makes `next/image`'s main benefit (automatic optimization) moot for local assets, which likely motivated the plain `<img>` shortcut, but `next/image` still provides lazy-loading and explicit width/height (layout-shift prevention) independent of the optimizer.
- Improvement path: Swap remaining `<img>` tags for `next/image` where width/height are known, to get lazy-loading and CLS prevention even with the optimizer disabled.

## Fragile Areas

**Strava OAuth callback branching (`isLoggedIn` / attach-vs-login paths):**
- Files: `src/app/auth/strava/callback/page.tsx`
- Why fragile: This file has already been the site of one documented production bug (`.planning/fixes/strava-reauth-account-switch-bug.md`) caused by changing the branch condition from plain `isLoggedIn` to `isLoggedIn && !pendingUnlink` to route reauth through the wrong endpoint — the blind-login path resolves accounts only by Strava `athlete_id` with no email fallback, so a mismatch silently created a ghost account and "logged out" the user. The fix reverted to the simpler condition, but the underlying risk (any future `pendingUnlink`/reauth special-casing here breaks the same way) is structural, not removed.
- Safe modification: Any change to this file's branch logic must preserve the invariant documented in the fix's "Why these design choices" section — reauth and normal-connect both go through the ATTACH endpoint (`stravaApi.exchangeCode`) whenever the user already has a valid session; only a genuinely logged-out user hits the LOGIN endpoint (`stravaApi.login`).
- Test coverage: None (no test suite in the repo at all — see Test Coverage Gaps below). This is the single highest-risk untested file given its bug history.

**WhatsApp device linking/unlinking reauth gate (`REAUTH_REQUIRED` flow):**
- Files: `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts`, `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx`, `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx`, `src/shared/lib/apiClient.ts` (the `REAUTH_REQUIRED` carve-out inside `runmidApiClient`'s response interceptor)
- Why fragile: This area has been redesigned twice in rapid succession (`device-link-uses-wame-flow.md` deferred the OTP-based linking UI entirely after discovering the production WhatsApp Business Account isn't eligible for Authentication-category templates; `strava-reauth-account-switch-bug.md` then had to fix a regression this same reauth flow caused in the unrelated Strava callback). The `REAUTH_REQUIRED` special case in `apiClient.ts` only exists on `runmidApiClient`, not on plain `apiClient` (see Tech Debt above) — a latent trap if this endpoint is ever called through the wrong client.
- Safe modification: Before touching this flow again, re-read both `.planning/fixes/device-link-uses-wame-flow.md` and `.planning/fixes/strava-reauth-account-switch-bug.md` in full — they document non-obvious backend constraints (Meta template eligibility gating, `login_at` claim requirements) that aren't visible from the frontend code alone.
- Test coverage: None.

**`TrainerPortal.tsx` and `PlansSection.tsx` — large, state-heavy components:**
- Files: `src/features/portal-coaching/components/TrainerPortal.tsx` (440 lines), `src/features/settings/components/PlansSection.tsx` (431 lines)
- Why fragile: Both mix significant business logic (pricing-interval math in `PlansSection.tsx`'s `effectiveMonthlyCentavos`/`savingsPercent`; coaching-rule CRUD and trainer-portal tab state in `TrainerPortal.tsx`) with large render trees in a single file, making partial changes harder to reason about safely.
- Safe modification: Prefer extracting pure calculation functions (already partially done — `formatCurrency`, `formatDate`, `effectiveMonthlyCentavos`, `savingsPercent` are already top-level pure functions in `PlansSection.tsx`) into their own files rather than adding more branches inline.
- Test coverage: None.

**16 `eslint-disable-next-line react-hooks/exhaustive-deps` suppressions:**
- Files: `src/app/portal/page.tsx`, `src/app/portal/trainer/layout.tsx`, `src/app/settings/page.tsx`, `src/app/portal/(admin)/layout.tsx`, `src/features/chat/components/Chat.tsx`, `src/features/promoCode/components/PromoCodeInput.tsx`, `src/features/account/components/DeleteAccountSection.tsx`, `src/features/portal-coaching/components/DeleteProfileModal.tsx`, `src/features/onboarding/components/OnboardingFlow.tsx` (9 of the 16 total `eslint-disable` comments in the repo; the rest suppress `@next/next/no-img-element` or `react/no-danger`)
- Why fragile: Each suppression is a point where a `useEffect`/`useCallback` intentionally runs with a stale closure over some dependency — correct today, but silently wrong if a future edit changes what the effect needs to read, since the linter can no longer catch it.
- Safe modification: When editing any of these effects, manually verify every value referenced inside is either stable or intentionally excluded (e.g. "run once on mount" effects checking auth), not just leave the disable comment in place by habit.
- Test coverage: None.

## Scaling Limits

**Single shared `axios` instance per backend, no request cancellation/dedup framework:**
- Current capacity: Each of the 5 axios clients in `apiClient.ts` is a single long-lived instance; React Query (`@tanstack/react-query`) is used for some flows (`useSubscription`, `useUserTier`, Strava/Garmin status) but many feature hooks (`useChat`, `useOnboarding`) use plain `useState`/`useCallback` without React Query's caching/dedup/cancellation.
- Limit: Not a hard limit today given the product's current scale (internal portal is "1-2 operators" per `team.md`), but rapid double-submits or navigation-away-mid-request in non-React-Query hooks have no built-in cancellation, risking race conditions (e.g. a stale response landing after a newer one).
- Scaling path: Standardize on React Query for all server-state hooks (already the documented pattern in `CLAUDE.md`'s "State Management" section) rather than the mixed `useState`-based approach still present in chat/onboarding.

## Dependencies at Risk

**No test framework or test files anywhere in the repo:**
- Risk: Zero `*.test.*`/`*.spec.*` files exist; no Jest/Vitest/Playwright/Cypress/Testing Library dependency in `package.json`; no `test` script. This is a confirmed, affirmed team practice (test-after via manual UAT, per `team.md`), not an oversight — but it means every concern in this document that says "Test coverage: None" has no automated backstop at all, and regressions (like the two documented Strava/WhatsApp bugs) are caught only by manual QA or production reports.
- Impact: Any refactor of the fragile areas above (Strava callback, WhatsApp reauth, the duplicated token-refresh logic) carries full regression risk with no automated safety net.
- Migration plan: Not applicable — this is an affirmed team practice, not a dependency to migrate away from. Noted here for completeness per the project's own CONCERNS template; see Test Coverage Gaps below for the same point framed as a gap rather than a risk.

## Missing Critical Features

**No centralized feature-flag mechanism:**
- Problem: Toggling providers/features (Google login, Google Health connect button, host-based login visibility) is done via source edits and redeploys rather than a runtime-configurable flag, as seen in the repeated on/off commit history described under Known Bugs above.
- Blocks: Quick experiments or emergency kill-switches for a misbehaving integration require a code change + full deploy cycle rather than a config toggle.

## Test Coverage Gaps

**Entire application — no automated tests of any kind:**
- What's not tested: Every hook, component, service, and page in `src/`.
- Files: All of `src/`
- Risk: Confirmed highest-risk areas given actual bug history are the Strava OAuth callback (`src/app/auth/strava/callback/page.tsx`) and the WhatsApp device reauth flow (`src/features/whatsapp-device/`) — both have already shipped regressions once.
- Priority: High for the two areas above given their bug history; Medium for the large state-heavy components (`TrainerPortal.tsx`, `PlansSection.tsx`, `useOnboarding.ts`); Low/not-applicable for the rest per the team's affirmed test-after/manual-UAT posture in `team.md`.

---

*Concerns audit: 2026-12-26*
