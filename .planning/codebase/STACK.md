# Technology Stack

**Analysis Date:** 2026-12-26

## Languages

**Primary:**
- TypeScript 5.x (`^5`) - All application code (`src/**/*.ts`, `src/**/*.tsx`), strict mode enabled

**Secondary:**
- JavaScript (CommonJS) - Config files: `next.config.js`, `postcss.config.js`, `tailwind.config.ts` is TS but others are `.js`

## Runtime

**Environment:**
- Node.js 20 (Alpine) - `Dockerfile` uses `node:20-alpine` for both build and runner stages
- No `.nvmrc` or `engines` field in `package.json` pinning a local Node version — Docker image is the only enforced pin

**Package Manager:**
- npm
- Lockfile: `package-lock.json` present (committed)
- Dockerfile uses `npm ci` for reproducible installs

## Frameworks

**Core:**
- Next.js 14.2.21 - App Router, `output: 'standalone'` for Docker deployment (`next.config.js`)
- React 18.x (`^18`) - UI rendering
- React DOM 18.x (`^18`) - DOM bindings

**Testing:**
- Not detected - no test framework configured (no Jest/Vitest/Playwright config, no `*.test.*`/`*.spec.*` files anywhere in the repo, no test script in `package.json`). Confirmed team practice (`aidlc/.aidlc-engine/active-memory/team.md`): manual review + UAT is the deliberate gate, no automated suite.

**Build/Dev:**
- Next.js built-in compiler (SWC) - build and dev server (`npm run dev`, `npm run build`)
- TypeScript 5.x - type checking only (`"noEmit": true` in `tsconfig.json`)
- ESLint 8.x (`^8`) with `eslint-config-next` 14.2.21 - linting, `extends: "next/core-web-vitals"` only, no custom rules (`.eslintrc.json`)
- PostCSS 8.x (`^8`) + Autoprefixer ^10.4.27 - CSS processing (`postcss.config.js`)
- No Prettier config present — formatting relies on editor/ESLint defaults (confirmed intentional in team memory)

## Key Dependencies

**Critical:**
- `axios` ^1.13.6 - HTTP client for all backend API communication (`src/shared/lib/apiClient.ts`) — five separate axios instances, see INTEGRATIONS.md
- `@tanstack/react-query` ^5.90.21 - Server state management/caching (`src/shared/providers/QueryProvider.tsx`): 1-minute `staleTime`, `refetchOnWindowFocus: false`
- `react-hook-form` ^7.71.2 + `@hookform/resolvers` ^5.2.2 - Form state management with schema-based validation resolvers
- `zod` ^4.3.6 - Schema validation (`src/features/auth/schemas/`, and other feature `schemas/` dirs)

**UI:**
- `tailwindcss` ^3.4.1 - Utility-first CSS framework (`tailwind.config.ts`), dark mode via `darkMode: 'class'`
- `@radix-ui/react-avatar` ^1.0.4, `@radix-ui/react-scroll-area` ^1.0.5, `@radix-ui/react-slot` ^1.0.2 - Accessible headless primitives underlying `src/components/ui/`
- `lucide-react` ^0.312.0 - Icon library
- `class-variance-authority` ^0.7.0 - Component variant styling (used by shadcn-style `ui/` components)
- `clsx` ^2.1.0 + `tailwind-merge` ^2.2.0 - Conditional class joining / Tailwind class de-duplication (combined in `src/lib/utils.ts` `cn()` helper)
- `@fontsource/barlow` ^5.3.1, `@fontsource/barlow-condensed` ^5.3.1 - Self-hosted web fonts
- `qrcode.react` ^4.2.0 - Renders the WhatsApp linking QR code (`src/features/whatsapp-cta/components/WhatsAppQR.tsx`)

**Scaffolding:**
- `components.json` present (shadcn/ui config: style `default`, baseColor `neutral`, RSC enabled) — used historically/occasionally to scaffold new `src/components/ui/` primitives via the shadcn CLI; the project does not currently run shadcn as a build step

## Configuration

**TypeScript (`tsconfig.json`):**
- Target: ES2022, lib `["ES2022", "dom", "dom.iterable"]`
- Module resolution: `bundler`, module `esnext`
- Strict mode enabled, `skipLibCheck: true`, `isolatedModules: true`
- Path alias: `@/*` → `./src/*`
- `next` TS plugin registered

**Tailwind (`tailwind.config.ts`):**
- Dark mode: class-based (`darkMode: 'class'`)
- Content globs cover `src/{pages,components,features,app}`
- Custom design tokens via CSS variables: `--background`, `--foreground`, `--accent`, `--border`, `--bubble-user`, `--sidebar-bg`, etc.
- Custom static color tokens: `track` (`#D2675F`/`#F6DDD9`), `navy` (`#14162E`)
- Custom animation: `shimmer`

**Build (`next.config.js`):**
- Output: `standalone` (optimized for Docker, used by `Dockerfile`)
- Images: `unoptimized: true` (no image optimization server), `dangerouslyAllowSVG: false`, empty `remotePatterns`
- Custom `headers()` function forces `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` on all authenticated routes (`/chat`, `/settings`, `/onboarding`, `/group`, `/training`, `/auth`, `/portal`, `/events`) and their sub-paths — prevents a PWA installed on a phone home screen from serving a stale build

**PWA:**
- `public/manifest.json` - name "Runmind: seu treinador de corrida", `display: standalone`, theme/background color `#14162E`, lang `pt-BR`, icons 192/512
- `public/sw.js` - minimal service worker (install/activate/fetch listeners only, no offline caching — "satisfies Chromium install criteria")
- `src/components/RegisterSW.tsx` (referenced in `src/app/layout.tsx`) - registers the service worker client-side

## Environment Variables

All runtime config is `NEXT_PUBLIC_*` (baked into the client bundle at build time, per Next.js convention — no server-only secrets in this app).

- `NEXT_PUBLIC_API_URL` - General API base URL (`apiClient`)
- `NEXT_PUBLIC_AUTH_API_URL` - Auth service "cara-cracha" (`authApiClient`)
- `NEXT_PUBLIC_RUNMID_API_URL` - Main RunMid backend (`runmidApiClient`, `portalApiClient`)
- `NEXT_PUBLIC_CHAT_API_URL` - Chat/AI agent service (`chatApiClient`)
- `NEXT_PUBLIC_BACKOFFICE_API_URL` - Backoffice/mana-analytics service (`backofficeApiClient`) — present in CI build-args and `apiClient.ts` but **not listed** in `.env.example`
- `NEXT_PUBLIC_STRAVA_CLIENT_ID` - Strava OAuth client ID (differs between deploy paths — see INTEGRATIONS.md and CONCERNS)
- `NEXT_PUBLIC_STRAVA_REDIRECT_URI` - Strava OAuth redirect (documented in `.env.example`, overridden at runtime using `window.location.origin` in `src/features/strava/utils/oauth.ts`, so this var appears unused by current code)
- `NEXT_PUBLIC_GARMIN_CLIENT_ID` - Garmin Connect OAuth client ID (`src/features/garmin/utils/*.ts`) — used in code but **not present** in `.env.example`

**Env files (existence only, contents not read):**
- `.env.example` - template, documents 4 of the ~8 vars actually in use
- `.env.local` - present (local development, gitignored)
- `.env.production` - present (production values, gitignored) — per `Dockerfile` comment, this is the authoritative source Next.js reads at `next build` time (`next build` auto-loads `.env.$NODE_ENV`); the Docker `ARG`/`ENV` chain was removed because it silently clobbered values to empty strings when building via `gcloud run deploy --source=.`

## Platform Requirements

**Development:**
- Node.js 20+, npm
- `.env.local` configured with the vars above
- `npm run dev` for local dev server (also available as `./scripts/deploy.sh local`, which frees port 3000 first)

**Production:**
- Google Cloud Run, region `us-central1`, project `runmind-483617`, service name `runmind-app`
- Docker container: multi-stage `node:20-alpine` build → non-root `nextjs` user runner, port 8080 (`Dockerfile`)
- Two independent, intentionally-coexisting deploy paths (see INTEGRATIONS.md "CI/CD & Deployment" for the discrepancy between them):
  1. `.github/workflows/deploy.yml` - GitHub Actions, auto-triggers on push to `main` (ignoring `.planning/**`, `*.md`, `.claude/**`), runs `npm run lint` as a gate, builds via Docker, pushes to `gcr.io/runmind-483617/runmind-app`, deploys via `google-github-actions/deploy-cloudrun@v2`
  2. `cloudbuild.yaml` + `scripts/deploy.sh prod` - manual local Docker build (no lint step) + `gcloud run deploy`, pushes to Artifact Registry (`us-central1-docker.pkg.dev/.../cloud-run-source-deploy/runmind-app`)
- No staging/homologation environment in either path — both deploy straight to the production `runmind-app` Cloud Run service

---

*Stack analysis: 2026-12-26*
