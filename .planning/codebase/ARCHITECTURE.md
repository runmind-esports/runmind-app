<!-- refreshed: 2026-12-26 -->
# Architecture

**Analysis Date:** 2026-12-26

## System Overview

```text
┌───────────────────────────────────────────────────────────────────────┐
│                     Next.js App Router (src/app/)                      │
│  Thin page/layout files — compose feature components, run auth guards  │
│  `src/app/chat/page.tsx` `src/app/settings/page.tsx`                   │
│  `src/app/portal/(admin)/layout.tsx` `src/app/portal/trainer/layout.tsx`│
└───────────┬─────────────────────┬──────────────────────┬──────────────┘
            │                     │                       │
            ▼                     ▼                       ▼
┌────────────────────┐ ┌────────────────────┐ ┌─────────────────────────┐
│ Consumer features   │ │ Portal (B2B) features│ │ Landing / static pages │
│ `src/features/chat` │ │ `src/features/      │ │ `src/features/landing` │
│ `.../training`      │ │   portal-*`          │ │ `src/app/privacy` etc  │
│ `.../onboarding`...  │ │ (admin + trainer)    │ │ (no auth, no API)      │
└──────────┬───────────┘ └──────────┬───────────┘ └─────────────────────────┘
           │ hooks (useQuery/useState) + services (axios wrapper)
           ▼
┌───────────────────────────────────────────────────────────────────────┐
│          Axios clients with JWT interceptors (`src/shared/lib/         │
│          apiClient.ts`): apiClient, authApiClient, runmidApiClient,    │
│          chatApiClient, backofficeApiClient, portalApiClient           │
└───────────┬─────────────────────┬──────────────────────┬──────────────┘
            │                     │                       │
            ▼                     ▼                       ▼
     Auth service          RunMid backend            Chat/AI agent
   (cara-cracha, JWT      (activities, Strava,      (conversations,
   issue/refresh)          whatsapp, mana,            messages, projects)
                            promo-codes, portal)
```

External backend services (auth, runmid-api, chat-agent) are separate
repositories, not part of this codebase — they are consumed purely as HTTP
APIs through the axios clients above.

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| Root layout | Theme flash-prevention script, `QueryProvider`/`ThemeProvider` wrap, service worker registration | `src/app/layout.tsx` |
| Axios clients + token storage | JWT injection, 401 refresh-and-retry, per-identity-space token keys | `src/shared/lib/apiClient.ts` |
| Feature barrel (`index.ts`) | Public API surface for a feature module (components/hooks/services/types) | `src/features/<feature>/index.ts` |
| Service module | One axios client's worth of typed REST calls for a feature | `src/features/<feature>/services/*Api.ts` |
| Hook module | Stateful glue: `useQuery`/`useState` + service calls, returns UI-ready state/actions | `src/features/<feature>/hooks/use*.ts` |
| Page/layout (App Router) | Route entry point: auth guard + compose feature components, no business logic | `src/app/**/page.tsx`, `src/app/**/layout.tsx` |
| Portal auth guard | Role-gated redirect (`admin`/`trainer`) shared by all `/portal/*` route groups | `src/app/portal/(admin)/layout.tsx`, `src/app/portal/trainer/layout.tsx` |
| Service worker | PWA offline/installability; registered client-side only | `public/sw.js`, `src/components/RegisterSW.tsx` |

## Pattern Overview

**Overall:** Client-rendered SPA shell inside Next.js App Router — the App
Router provides file-system routing and a handful of server-rendered
exceptions (see below), but nearly every page is `'use client'` and fetches
its own data after mount. There is no custom backend in this repo: it is a
pure frontend that talks to three to five independently deployed backend
services over HTTP.

**Key Characteristics:**
- Feature-based vertical slicing (`src/features/<name>/`) — each feature owns
  its own components, hooks, services, types, and (sometimes) utils/i18n/assets
- 27 feature modules as of this analysis, roughly split into three product
  surfaces: consumer app (chat, training, onboarding, settings, account,
  subscription, strava/garmin/google-health, whatsapp-*, runPoints,
  promoCode, my-group, events, waitlist, triage), portal/admin app
  (`portal-auth`, `portal-accounts`, `portal-coaching`, `portal-events`,
  `portal-promo-codes`, `portal-trainer`, `portal-waitlist`), and marketing
  (`landing`)
- Multiple independent backend services reached via dedicated axios
  instances, each with its own base URL env var and its own
  auth/refresh/error-handling behavior
- Two entirely separate auth/token spaces coexist in the same browser:
  consumer identity (`runmind_access_token` / `runmind_refresh_token`,
  Google/Strava/Garmin OAuth) and portal/admin identity
  (`runmind_portal_access_token`, email+password, no refresh flow) — see
  `portalTokenStorage` vs `tokenStorage` in `src/shared/lib/apiClient.ts`
- No server actions, no API routes (`src/app/api/`), no middleware.ts — all
  data access is client-side REST via axios

## Layers

**Pages/Layouts (App Router):**
- Purpose: Route entry points, layout composition, auth-guard gating
- Location: `src/app/`
- Contains: Thin page components (`export default function ...Page()`),
  route-group layouts for shared chrome and auth checks
- Depends on: Feature modules (via barrel `index.ts`), `src/shared/lib`
- Used by: Next.js file-system router

**Feature modules:**
- Purpose: Self-contained business/product domains
- Location: `src/features/<feature>/`
- Contains: `components/`, `hooks/`, `services/`, `types/`, optionally
  `utils/`, `i18n/`, `assets/`
- Depends on: `src/shared/`, `src/components/ui/`, `src/lib/`, and
  occasionally sibling features (e.g. `settings` imports from `account`,
  `runPoints`, `subscription`, `whatsapp-cta`, `whatsapp-device`)
- Used by: Page components in `src/app/`, and occasionally other features

**Shared infrastructure:**
- Purpose: Cross-cutting utilities, providers, hooks usable by any feature
- Location: `src/shared/`
- Contains: `lib/apiClient.ts` (six axios instances + two token-storage
  objects), `lib/frontendHost.ts`, `lib/pwaInstall.ts`, `providers/
  QueryProvider.tsx`, `providers/ThemeProvider.tsx`, `hooks/useTheme.ts`,
  `hooks/useUserProfile.ts`, `config/featureFlags.ts`
- Depends on: External libraries (axios, `@tanstack/react-query`)
- Used by: All feature modules

**UI primitives:**
- Purpose: Reusable Radix-based building blocks
- Location: `src/components/ui/`
- Contains: `button.tsx`, `avatar.tsx`, `card.tsx`, `scroll-area.tsx`,
  `textarea.tsx`, `shimmer.tsx`
- Depends on: Radix UI, `src/lib/utils.ts` (`cn()` helper)
- Used by: Feature components

**App-level components:**
- Purpose: Cross-route concerns that don't belong to one feature
- Location: `src/components/` (flat, no subfolders)
- Contains: `RegisterSW.tsx` (service-worker registration), `InstallPWAButton.tsx`
- Depends on: `src/shared/lib/pwaInstall.ts`
- Used by: `src/app/layout.tsx` and settings' install section

## Data Flow

### Primary Request Path (consumer feature, e.g. Chat)

1. Page mounts and runs an auth guard — `useAuth()` resolves
   `isAuthenticated` from a React Query–wrapped profile fetch
   (`src/features/auth/hooks/useAuth.ts`); `Chat` redirects to `/login` if
   unauthenticated (`src/features/chat/components/Chat.tsx:20-29`)
2. Feature hook (e.g. `useChat`) calls a service method, which calls the
   appropriate axios client (`chatApiClient.post(...)` in
   `src/features/chat/services/chatApi.ts`)
3. Axios request interceptor injects `Authorization: Bearer <token>` from
   `tokenStorage.getAccessToken()` (`src/shared/lib/apiClient.ts:253-262`)
4. On success, hook updates local/React Query state; optimistic updates are
   used in chat (user message appended before the network response returns)
5. On 401, the response interceptor on `apiClient`/`runmidApiClient`
   attempts a token refresh via `authApiClient.post('/api/auth/refresh', ...)`
   and retries the original request once; `chatApiClient` and
   `backofficeApiClient` do **not** auto-refresh (no response-side recovery,
   errors surface directly to the caller)

### Portal (admin/trainer) Auth Flow

1. `/portal/login` collects email+password, calls `portalAuthApi` against
   `portalApiClient` (base URL = `NEXT_PUBLIC_RUNMID_API_URL`, same backend
   as the consumer `runmidApiClient` but a completely separate token/identity
   space)
2. Token stored under `runmind_portal_access_token` via `portalTokenStorage`
   (`src/shared/lib/apiClient.ts:302-317`) — deliberately distinct keys so a
   browser used for both consumer and portal sessions never collides
3. Route-group layouts (`src/app/portal/(admin)/layout.tsx`,
   `src/app/portal/trainer/layout.tsx`) call `usePortalAuth()` and redirect
   to `/portal/login` if `!isAuthenticated` or role mismatch — this guard
   runs once per layout, not per page, so every nested page under that
   route group inherits it for free
4. No refresh flow for the portal token (7-day long-lived JWT); a 401/403
   from `portalApiClient` clears the token and hard-redirects to
   `/portal/login` (`src/shared/lib/apiClient.ts:341-352`)

### WhatsApp/Account Re-auth Retry Flow

1. A sensitive action (unlink WhatsApp device, delete account) can return a
   deliberate `REAUTH_REQUIRED` 401 from `runmidApiClient` — the response
   interceptor explicitly skips its normal refresh logic for this code
   (`src/shared/lib/apiClient.ts:176-189`) because a refreshed token still
   lacks the fresh-login claim the backend gate checks
2. The caller (e.g. `useWhatsAppDevice`) redirects the user through a fresh
   Google/Strava OAuth login
3. On return, the user lands back on `/settings?retry_unlink=1` or
   `/settings?retry_delete_account=1`; `SettingsContent` reads that query
   param, switches to the right tab, and the relevant section hook
   auto-retries the original call (`src/app/settings/page.tsx:60-78`)

**State Management:**
- Server state: React Query (`@tanstack/react-query`) for anything fetched
  from a backend — profile, Strava/Garmin status, subscription tier, portal
  resources
- Local UI state: `useState`/`useCallback` inside feature hooks (chat
  messages, onboarding step, sidebar open/closed, active settings tab)
- Persisted state: `localStorage` for JWT tokens (two separate key sets, see
  above), theme preference (`runmind-theme`), Strava OAuth CSRF state
  (`strava_oauth_state`)
- No global client-state library (no Redux/Zustand/Jotai) — all cross-
  component state is either React Query cache or prop-drilled hook state

## Key Abstractions

**Axios client registry:**
- Purpose: One axios instance per backend service + per identity space,
  each with its own interceptor behavior
- Location: `src/shared/lib/apiClient.ts` (354 lines — the single largest
  non-component file in `src/`)
- Instances: `apiClient` (general, with refresh), `authApiClient` (no
  interceptor, used as the refresh target), `runmidApiClient` (refresh +
  `REAUTH_REQUIRED` carve-out), `chatApiClient` (JWT only, no refresh),
  `backofficeApiClient` (JWT only, no refresh), `portalApiClient` (separate
  token space, no refresh, 401/403 hard-redirect)
- Usage: feature service files import exactly one of these per call

**Feature service object:**
- Purpose: Encapsulate all REST calls for a feature behind a typed object
- Examples: `src/features/chat/services/chatApi.ts`,
  `src/features/portal-auth/services/portalAuthApi.ts`,
  `src/features/strava/services/stravaApi.ts`
- Pattern: `export const xApi = { methodName: async (...) => { const res =
  await xApiClient.get<ResponseType>('/path'); return res.data } }`

**Feature hook:**
- Purpose: Encapsulate stateful logic/side effects, bridge service calls
  into UI-ready state
- Examples: `src/features/chat/hooks/useChat.ts` (275 lines),
  `src/features/onboarding/hooks/useOnboarding.ts` (244 lines),
  `src/features/auth/hooks/useAuth.ts`
- Pattern: combines `useQuery`/`useState`/`useCallback`, returns a flat
  object of `{ state..., actions... }`

**Feature barrel (`index.ts`):**
- Purpose: Public API for a feature module
- Examples: `src/features/chat/index.ts`, `src/features/portal-auth/index.ts`
- Pattern: re-exports grouped under `// Components`, `// Services`,
  `// Hooks`, `// Utils`, `// Types` comments
- **Exception:** `src/features/settings/` has no `index.ts` — every consumer
  (`src/app/settings/page.tsx`) imports its components via deep paths
  (`@/features/settings/components/IntegrationsSection`); this is the one
  feature module that does not follow the barrel convention

**Route-group layout as auth gate:**
- Purpose: Centralize an auth/role check once per route subtree instead of
  per page
- Examples: `src/app/portal/(admin)/layout.tsx`, `src/app/portal/trainer/layout.tsx`
- Pattern: client layout component calls a `usePortalAuth`/`useAuth`-style
  hook in `useEffect`, `router.replace()`s away and renders `null` until the
  check resolves

## Entry Points

**Root layout:**
- Location: `src/app/layout.tsx`
- Triggers: Every page render
- Responsibilities: Inline theme-flash-prevention script (reads
  `localStorage['runmind-theme']` before paint), wraps children in
  `QueryProvider` → `ThemeProvider`, mounts `RegisterSW` for PWA service
  worker registration, sets `<html lang="pt-BR">`

**Landing page:**
- Location: `src/app/page.tsx`
- Triggers: Root URL `/`
- Responsibilities: Server component — reads `headers().get('host')` to
  decide whether to show the login CTA (`isProductionHost`), emits
  Organization JSON-LD for WhatsApp Business verification scraping, renders
  `<LandingPage>` from `@/features/landing`

**Chat:**
- Location: `src/app/chat/page.tsx`
- Triggers: `/chat` route
- Responsibilities: Renders `<Chat />`; the component itself owns the
  auth-guard redirect and onboarding-completion check

**Settings:**
- Location: `src/app/settings/page.tsx`
- Triggers: `/settings` route (query params `tab`, `subscription`,
  `retry_unlink`, `retry_delete_account` drive tab selection and post-
  redirect retries)
- Responsibilities: Tabbed shell (Integrations/Plans/Consumption/
  Install/Account) composing five feature sections; wrapped in
  `<Suspense>` because it reads `useSearchParams()`

**Onboarding:**
- Location: `src/app/onboarding/page.tsx`
- Triggers: `/onboarding` route
- Responsibilities: Renders `<OnboardingFlow />` from `@/features/onboarding`

**Training:**
- Location: `src/app/training/layout.tsx` + `src/app/training/{page,week,
  history,history/[id],workout/[id]}.tsx`
- Triggers: `/training`, `/training/week`, `/training/history`,
  `/training/history/[id]`, `/training/workout/[id]`
- Responsibilities: Shared `TrainingLayout` chrome wrapping dashboard,
  weekly calendar, history list/detail, and workout execution screens

**Portal (admin + trainer):**
- Location: `src/app/portal/page.tsx` (role-based redirect),
  `src/app/portal/login/page.tsx`, `src/app/portal/(admin)/*`,
  `src/app/portal/trainer/*`
- Triggers: `/portal`, `/portal/login`, `/portal/accounts`,
  `/portal/events`, `/portal/promo-codes`, `/portal/waitlist`,
  `/portal/trainer`, `/portal/trainer/groups[/[id]]`,
  `/portal/trainer/exceptions`, `/portal/trainer/triage`
- Responsibilities: Internal admin/trainer tools, gated by `usePortalAuth`
  role checks in the two route-group layouts

**OAuth callbacks:**
- Location: `src/app/auth/strava/callback/page.tsx` (260 lines),
  `src/app/auth/garmin/callback/page.tsx`, `src/app/auth/google/callback/page.tsx`
- Triggers: OAuth provider redirects
- Responsibilities: Validate CSRF state, exchange code for tokens, redirect
  to `/settings` or `/onboarding`; dedicated error UI per failure type

**Static/legal pages:**
- Location: `src/app/privacy/page.tsx` (303 lines), `src/app/terms/page.tsx`,
  `src/app/data-deletion/page.tsx`
- Triggers: `/privacy`, `/terms`, `/data-deletion`
- Responsibilities: Self-contained static content, no feature imports, no
  auth

## Architectural Constraints

- **Threading:** Single-threaded browser execution; no web workers besides
  the PWA service worker (`public/sw.js`), which only handles
  caching/install, not app logic
- **Global state:** Module-level mutable state in `src/shared/lib/apiClient.ts`
  — `isRefreshing` and `failedQueue` are shared across the whole app for
  `apiClient` and independently duplicated for `runmidApiClient` (two
  separate refresh queues, each with its own module-level flag/array)
- **No middleware.ts / API routes:** All auth enforcement happens client-side
  in React (layout/page-level `useEffect` + redirect); there is no
  server-side route protection, so a flash of the gated page's shell (before
  `useEffect` fires) is possible on slow clients
- **Two coexisting, non-interacting auth spaces:** consumer (`runmind_*`
  keys) and portal (`runmind_portal_*` keys) — code that assumes only one
  exists (e.g. a shared logout-everywhere utility) would miss the other
- **PWA caching risk:** `next.config.js` explicitly disables caching
  (`Cache-Control: private, no-cache, no-store`) on all authenticated routes
  specifically because a installed-PWA tab can resume from background
  indefinitely and get stuck on a stale build otherwise

## Anti-Patterns

### Deep feature imports bypassing the barrel file

**What happens:** 44+ import statements across the codebase import directly
from a feature's internal `components/`, `hooks/`, or `services/` path
(e.g. `@/features/settings/components/IntegrationsSection`) instead of the
feature's `index.ts` barrel.
**Why it's wrong:** Defeats the stated purpose of barrel files as the
feature's public API — internal refactors inside a feature can silently
break unrelated callers, and it's inconsistent with the convention
documented in `CLAUDE.md`.
**Do this instead:** Add/use the feature's `index.ts` and import from
`@/features/<feature>` (as `src/features/chat/index.ts` and
`src/features/portal-auth/index.ts` already do correctly). `src/features/settings/`
is the one module missing an `index.ts` entirely — adding one would remove
most of these violations in a single change.

### Auth guard duplicated per-layout instead of centralized

**What happens:** `src/app/portal/(admin)/layout.tsx` and
`src/app/portal/trainer/layout.tsx` contain near-identical
`useEffect`-based redirect logic (role check + `router.replace('/portal/login')`
+ render `null`), and the top-level `src/app/portal/page.tsx` repeats the
same `isAuthenticated`/role branching a third time.
**Why it's wrong:** Any future change to the portal auth-gate behavior (e.g.
adding a third role, changing the redirect target) must be made in three
places; it already drifted once (noted in the trainer layout's own comment
as "mirrors the (admin) route group's pattern").
**Do this instead:** Extract a shared `<PortalAuthGuard role="admin|trainer">`
wrapper or a `usePortalAuthGuard(role)` hook in `src/features/portal-auth/`
that the three call sites compose instead of reimplementing.

## Error Handling

**Strategy:** Try/catch at the hook layer; errors are converted to
user-facing Portuguese strings stored in local state and rendered inline.

**Patterns:**
- `console.error('<Descriptive prefix>:', error)` followed by
  `setError('Erro ao ... Tente novamente.')`
- Axios 401 on `apiClient`/`runmidApiClient`: automatic refresh-and-retry,
  falling back to `tokenStorage.clearTokens()` + hard redirect to `/login`
  on refresh failure
- Axios 401/403 on `portalApiClient`: immediate token clear + redirect to
  `/portal/login`, no refresh attempted
- `REAUTH_REQUIRED` responses from `runmidApiClient` deliberately bypass the
  refresh interceptor and propagate to the caller for a dedicated re-auth UX
- No global error boundary (`error.tsx`) detected anywhere under `src/app/`

## Cross-Cutting Concerns

**Logging:** `console.error` only, no structured logging library, no
server-side log aggregation (frontend-only repo)

**Validation:** Zod schemas + React Hook Form resolvers, scoped to auth
forms (`src/features/auth/schemas/`); most feature forms (settings, portal)
do not use schema validation

**Authentication:** Two independent JWT-based schemes (consumer OAuth,
portal email/password) layered entirely in the client via axios
interceptors and `useEffect` route guards — see Architectural Constraints

---

*Architecture analysis: 2026-12-26*
