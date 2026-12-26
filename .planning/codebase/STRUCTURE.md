# Codebase Structure

**Analysis Date:** 2026-12-26

## Directory Layout

```
runmind-app/
├── src/
│   ├── app/                  # Next.js App Router — pages, layouts, route groups
│   │   ├── (auth)/login/           # Login page (route group, no URL segment)
│   │   ├── auth/                   # OAuth callback routes
│   │   │   ├── strava/callback/
│   │   │   ├── garmin/callback/
│   │   │   └── google/callback/
│   │   ├── chat/                   # Main chat interface
│   │   ├── data-deletion/          # LGPD static page
│   │   ├── events/                 # Events feature route
│   │   ├── group/                  # My-group feature route
│   │   ├── onboarding/             # Onboarding flow route
│   │   ├── portal/                 # Internal admin/trainer portal
│   │   │   ├── (admin)/            # Admin route group (accounts, events, promo-codes, waitlist)
│   │   │   ├── login/
│   │   │   └── trainer/            # Trainer route group (groups, exceptions, triage)
│   │   ├── privacy/, terms/        # Static legal pages
│   │   ├── settings/               # Tabbed settings shell
│   │   ├── training/               # Dashboard, week, history, workout execution
│   │   ├── layout.tsx              # Root layout (providers, theme script, SW registration)
│   │   ├── page.tsx                # Landing page ("/")
│   │   └── globals.css
│   ├── components/           # App-level components not owned by one feature
│   │   └── ui/                     # Radix-based UI primitives (button, avatar, card, ...)
│   ├── features/              # Feature modules (27 total) — see below
│   ├── lib/                   # Generic helpers (cn(), generateId())
│   └── shared/                 # Cross-cutting infra
│       ├── config/                 # Feature flags
│       ├── hooks/                   # useTheme, useUserProfile
│       ├── lib/                     # apiClient.ts, frontendHost.ts, pwaInstall.ts
│       └── providers/               # QueryProvider, ThemeProvider
├── public/                    # Static assets, manifest.json, sw.js (PWA)
├── scripts/deploy.sh          # Manual Docker build + Cloud Run deploy
├── .github/workflows/deploy.yml  # Auto-deploy on push to main
├── Dockerfile, cloudbuild.yaml    # Container build configs (two deploy paths)
├── next.config.js, tsconfig.json, tailwind.config.ts
└── .planning/                  # GSD planning artifacts (this analysis lives here)
```

## Directory Purposes

**`src/app/`:**
- Purpose: Next.js App Router file-system routing — every folder is a URL
  segment, `page.tsx` is the route's content, `layout.tsx` wraps nested routes
- Contains: Thin `'use client'` page components that import and render a
  feature's top-level component; a few server components (`page.tsx` at
  root, `privacy`/`terms`/`data-deletion`)
- Key files: `layout.tsx` (root providers), `page.tsx` (landing), `(auth)/login/page.tsx`

**`src/features/<name>/`:**
- Purpose: One self-contained product/business domain
- Contains (typical): `components/`, `hooks/`, `services/`, `types/`, and
  an `index.ts` barrel; some features add `utils/` (chat, onboarding, strava,
  garmin, my-group, training), `i18n/` (onboarding, whatsapp-cta,
  whatsapp-device), or `assets/` (onboarding)
- Key files: `index.ts` is the module's public API — import from
  `@/features/<name>`, not a deep path (with the one exception noted below)

**`src/components/`:**
- Purpose: Components used across multiple routes/features that don't
  belong to a single feature domain
- Contains: `RegisterSW.tsx` (PWA service-worker registration, mounted in
  root layout), `InstallPWAButton.tsx`
- Key files: flat, no subfolders at this level except `ui/`

**`src/components/ui/`:**
- Purpose: Radix UI-based design-system primitives
- Contains: `button.tsx`, `avatar.tsx`, `card.tsx`, `scroll-area.tsx`,
  `textarea.tsx`, `shimmer.tsx`
- Key files: kebab-case filenames, each `React.forwardRef` + `displayName`

**`src/shared/`:**
- Purpose: Infrastructure shared by every feature — not a feature itself
- Contains: `lib/apiClient.ts` (six axios clients + token storage),
  `lib/frontendHost.ts` (host-based environment detection),
  `lib/pwaInstall.ts`, `providers/QueryProvider.tsx`,
  `providers/ThemeProvider.tsx`, `hooks/useTheme.ts`,
  `hooks/useUserProfile.ts`, `config/featureFlags.ts`
- Key files: `lib/apiClient.ts` is the single most-imported file in the
  codebase (354 lines, the largest non-component file)

**`src/lib/`:**
- Purpose: Generic, framework-agnostic helpers (distinct from `src/shared/`,
  which is app/infra-specific)
- Contains: `utils.ts` — `cn()` (Tailwind class merge via clsx + tailwind-merge),
  `generateId()`

**`public/`:**
- Purpose: Static assets served as-is, plus PWA artifacts
- Contains: `brand/` (logos, partner badges), `icons/` (PWA icons),
  `images/`, `manifest.json` (PWA manifest), `sw.js` (hand-written service worker)
- Generated: No (hand-authored, including `sw.js`)
- Committed: Yes

## Key File Locations

**Entry Points:**
- `src/app/layout.tsx`: Root layout — providers, theme-flash script, SW registration
- `src/app/page.tsx`: Landing page, server component
- `src/app/chat/page.tsx`, `src/app/settings/page.tsx`, `src/app/onboarding/page.tsx`,
  `src/app/training/layout.tsx`: Main authenticated app entry points
- `src/app/portal/page.tsx`, `src/app/portal/(admin)/layout.tsx`,
  `src/app/portal/trainer/layout.tsx`: Internal portal entry points + auth gates

**Configuration:**
- `next.config.js`: standalone output, unoptimized images, no-cache headers
  for authenticated routes
- `tsconfig.json`: `@/*` → `./src/*` path alias, strict mode, ES2022 target
- `tailwind.config.ts`: design tokens, dark mode (class-based), custom fonts
- `.eslintrc.json`: `next/core-web-vitals` only, no custom rules
- `.env.local` / `.env.production` (not read — see forbidden files policy):
  hold `NEXT_PUBLIC_*` backend URLs and OAuth client IDs

**Core Logic:**
- `src/shared/lib/apiClient.ts`: all HTTP client setup, auth token
  lifecycle, refresh logic — read this before touching any service file
- `src/features/<name>/services/*Api.ts`: all REST calls for a feature
- `src/features/<name>/hooks/use*.ts`: all stateful logic for a feature

**Testing:**
- Not applicable — no test framework, no test files anywhere in the
  repository (confirmed: zero `*.test.*`/`*.spec.*` files, no Jest/Vitest/
  Playwright/Cypress config, no `test` script in `package.json`)

## Naming Conventions

**Files:**
- Components: PascalCase — `ChatInput.tsx`, `TrainerPortal.tsx`, `PlansSection.tsx`
- Hooks: camelCase with `use` prefix — `useChat.ts`, `useOnboarding.ts`, `usePortalAuth.ts`
- Services: camelCase with `Api` suffix — `chatApi.ts`, `portalAuthApi.ts`, `coachingApi.ts`
- Types: either `<domain>.types.ts` (e.g. `coaching.types.ts`) or a bare
  `index.ts` inside a `types/` folder
- Utilities: camelCase — `imageValidation.ts`, `oauth.ts`
- UI primitives (`src/components/ui/`): kebab-case — `scroll-area.tsx`,
  `button.tsx` (the one place kebab-case is used; everywhere else is PascalCase/camelCase)

**Directories:**
- Feature folders: kebab-case or lowerCamelCase, inconsistently — most are
  kebab-case (`portal-auth`, `whatsapp-device`, `integration-alert`,
  `my-group`) but two are camelCase (`promoCode`, `runPoints`); no
  normalization has been applied across the 27 feature directories
- Standard subfolders inside every feature: `components/`, `hooks/`,
  `services/`, `types/` (not all features have all four — e.g. `landing`
  has no `services/` or `hooks/`, being purely static marketing content)

## Where to Add New Code

**New consumer-facing feature:**
- Create `src/features/<kebab-case-name>/` with `components/`, `hooks/`,
  `services/`, `types/`, and an `index.ts` barrel re-exporting the public API
- Add a route under `src/app/<route>/page.tsx` that imports the feature's
  top-level component from `@/features/<kebab-case-name>`
- If the feature needs its own backend calls, add a `services/<name>Api.ts`
  using the appropriate existing axios client from
  `src/shared/lib/apiClient.ts` (do not create a new axios instance unless
  the feature talks to a genuinely new backend service)

**New portal (admin/trainer) feature:**
- Follow the `portal-*` naming convention (`portal-<domain>`) to keep it
  visually grouped with the seven existing portal feature modules
- Use `portalApiClient` (not `runmidApiClient`) and `usePortalAuth` for the
  auth check — never reuse consumer `tokenStorage`/`useAuth`
- Add the route under `src/app/portal/(admin)/<name>/page.tsx` (admin role)
  or `src/app/portal/trainer/<name>/page.tsx` (trainer role) — the
  respective route-group `layout.tsx` already handles the auth redirect, so
  the new page itself needs no guard

**New shared UI primitive:**
- Add to `src/components/ui/` using kebab-case filename,
  `React.forwardRef` + `displayName`, built on Radix UI where an accessible
  primitive exists upstream

**New cross-feature utility:**
- Framework-agnostic helper → `src/lib/utils.ts` (or a new file beside it)
- App/infra-specific (needs env vars, providers, etc.) → `src/shared/lib/`
  or `src/shared/hooks/`

**New environment-gated capability:**
- Add a flag to `src/shared/config/featureFlags.ts` rather than deleting
  feature code outright (existing pattern: `GOOGLE_INTEGRATION_ENABLED`)

## Special Directories

**`.next/`:**
- Purpose: Next.js build output
- Generated: Yes
- Committed: No (gitignored)

**`node_modules/`:**
- Purpose: npm dependencies
- Generated: Yes
- Committed: No (gitignored)

**`aidlc/`:**
- Purpose: AI-DLC workflow framework state (memory, knowledge, intents) —
  not application code
- Generated: Partially (state files are tool-managed)
- Committed: Yes (per project convention; see root `CLAUDE.md`/`AGENTS.md`)

**`.planning/`:**
- Purpose: GSD planning artifacts (phase plans, codebase maps, fixes)
- Generated: Partially (this document and its siblings are tool-generated)
- Committed: Yes

**`public/`:**
- Purpose: Statically served files, including the hand-written PWA service
  worker (`sw.js`) and manifest
- Generated: No
- Committed: Yes

---

*Structure analysis: 2026-12-26*
