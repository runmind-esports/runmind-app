# Varredura de código do desenvolvedor — runmid-app

Varredura completa (full rescan), profundidade Standard, commit `e2473df4ed5f8444a328149a137892c18eaa256b` (2026-12-27). Este código é **referência** de como o app funciona hoje para a reescrita em Flutter; a especificação da reescrita vive em `../runmind-app-flutter/.planning` (fora deste repo, não lido).

## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - `src/app/` (38 arquivos: rotas App Router, layouts, callbacks OAuth, páginas legais, portal)
  - `src/shared/` (`lib/apiClient.ts`, `lib/frontendHost.ts`, `lib/pwaInstall.ts`, `config/featureFlags.ts`, `hooks/`, `providers/`)
  - `src/features/` (27 módulos; serviços, tipos e hooks lidos em todos; componentes lidos nos fluxos principais: auth, chat, onboarding, settings, integration-alert, training, my-group)
  - `src/components/` (`ui/*` primitivos Radix/CVA, `InstallPWAButton.tsx`, `RegisterSW.tsx`)
  - `src/lib/utils.ts`
  - `public/manifest.json`, `public/sw.js`
  - `package.json`, `next.config.js`, `tailwind.config.ts`, `tsconfig.json`, `postcss.config.js`, `components.json`, `.eslintrc.json`, `.env.example`
  - `Dockerfile`, `cloudbuild.yaml`, `scripts/deploy.sh`, `.github/workflows/deploy.yml`
- **Skimmed only**:
  - `.planning/` (artefatos GSD: PROJECT, ROADMAP, REQUIREMENTS, STATE, phases/, quick/, codebase/, research/ — documentação de processo, não código)
  - `Product-Definition/` (visão de produto, ambiente técnico, perguntas abertas)
  - `docs/` (plano de promo codes, UI-SPEC de login social, OpenAPI da Google Health API)
  - `public/brand/`, `public/images/`, `public/icons/` (ativos estáticos, só listados)
  - `.agents/skills/`, `.junie/skills/`, `.qwen/skills/` (skills Stripe de terceiros para assistentes de IA; não são código do app)
  - `README.md`, `CLAUDE.md`, `connect-iq-tile.png`, `Runmind_ O Futuro da Corrida Amadora no Brasil (Deep Dive).pptx.pdf` (só nome/tipo)
  - `criar-treino/` (pasta vazia)
- **Left out**:
  - `node_modules/` (dependências)
  - `.next/` (saída de build Next.js)
  - `.idea/` (cache de IDE, ignorado pelo `.gitignore`)
  - `tsconfig.tsbuildinfo`, `next-env.d.ts` (gerados, ignorados)
  - `.env.local`, `.env.production` (valores de ambiente; não abertos)
  - `runmind_brand.html`, `runmind_landing.html`, `strava_icon.png` (ignorados pelo `.gitignore` como temporários)
  - `.aidlc-workspace-sync-recovery-*/` (ignorados; ferramenta AI-DLC)
  - `.claude/`, `aidlc/`, `aidlc.code-workspace`, `skills-lock.json` e seções AI-DLC do `.gitignore` (instalação do AI-DLC, fora do escopo)

### Packages Found
- `runmid-app` — aplicação web (pacote único, sem workspaces) — TypeScript/React — frontend do RunMind (coach de corrida com IA) + landing page + portal administrativo/treinador, entregue como PWA.
- Módulos de feature em `src/features/` (barrel `index.ts` cada): `account`, `auth`, `chat`, `events`, `garmin`, `google-health`, `integration-alert` (novo, ainda não commitado), `landing`, `my-group`, `onboarding`, `promoCode`, `runPoints`, `settings`, `strava`, `subscription`, `training`, `triage`, `waitlist`, `whatsapp-cta`, `whatsapp-device`, `portal-accounts`, `portal-auth`, `portal-coaching`, `portal-events`, `portal-promo-codes`, `portal-trainer`, `portal-waitlist`.
- **Não existe projeto Capacitor neste repo**: nenhuma pasta `android/`/`ios/`, nenhum `capacitor.config.*`, nenhuma dependência `@capacitor/*`. A entrega mobile atual é PWA (`manifest.json` com `display: standalone`, `orientation: portrait`, service worker `public/sw.js`, botão de instalação).

### Build System
- **Type**: npm + Next.js 14 (SWC), saída `standalone`; imagem Docker multi-stage `node:20-alpine`.
- **Config Files**: `package.json`, `package-lock.json`, `next.config.js`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.js`, `components.json` (shadcn), `.eslintrc.json`, `Dockerfile`, `.dockerignore`, `.gcloudignore`, `cloudbuild.yaml`, `scripts/deploy.sh`, `.github/workflows/deploy.yml`.
- **Build Dependencies**: `src/app/*` → `src/features/*` (via barrels) → `src/shared/lib/apiClient.ts` → axios; `src/features/*/components` → `src/components/ui/*` → `src/lib/utils.ts`. Cruzamentos entre features: `chat`→`auth`,`onboarding`,`integration-alert`; `integration-alert`→`strava`,`garmin`,`google-health`; `settings` página→`runPoints`,`subscription`,`whatsapp-cta`,`whatsapp-device`,`account`; callbacks OAuth→`auth`,`strava`,`garmin`,`google-health`,`whatsapp-device`,`account`.

### APIs Discovered
- Cliente REST (axios) `runmidApiClient` (`NEXT_PUBLIC_RUNMID_API_URL`, backend `runmid-api`) — ~35 endpoints: auth Google/Strava/Garmin, training/profile, corredor/grupo, corredor/triage, events, strava/garmin/googlehealth, subscription, promo-codes, waitlist, whatsapp, users/me.
- Cliente REST `chatApiClient` (`NEXT_PUBLIC_CHAT_API_URL`, `chat-agent`) — 13 endpoints: chat/message (+attachment(s)), conversations, projects, mana/status.
- Cliente REST `authApiClient` (`NEXT_PUBLIC_AUTH_API_URL`, cara-cracha) — 1 endpoint: `POST /api/auth/refresh` (comentário no código: 404 em produção).
- Cliente REST `portalApiClient` (mesma base do runmid-api, token separado) — ~30 endpoints `/api/v1/admin/*`, `/api/v1/trainer/*`, `/api/v1/portal/auth/login`.
- `apiClient` (`NEXT_PUBLIC_API_URL`) e `backofficeApiClient` (`NEXT_PUBLIC_BACKOFFICE_API_URL`) — declarados, sem chamadas encontradas em `src/features`.
- API externa Strava (`https://www.strava.com/api/v3`, via `fetch` direto do navegador com access token obtido em `/api/v1/strava/access-token`) e autorização OAuth `https://www.strava.com/oauth/authorize`.
- Inventário completo em `api-documentation.md` da codekb.

### Frameworks & Libraries
- next — 14.2.21 — framework (App Router, standalone)
- react / react-dom — ^18 — UI
- typescript — ^5 — linguagem (strict)
- axios — ^1.13.6 — HTTP
- @tanstack/react-query — ^5.90.21 — estado de servidor
- react-hook-form ^7.71.2 + @hookform/resolvers ^5.2.2 + zod ^4.3.6 — formulários/validação
- tailwindcss ^3.4.1 + postcss ^8 + autoprefixer ^10.4.27 — estilos
- @radix-ui/react-avatar ^1.0.4, react-scroll-area ^1.0.5, react-slot ^1.0.2 — primitivos de UI
- class-variance-authority ^0.7.0, clsx ^2.1.0, tailwind-merge ^2.2.0 — variantes/classes
- lucide-react ^0.312.0 — ícones
- qrcode.react ^4.2.0 — QR code do CTA WhatsApp
- @fontsource/barlow, @fontsource/barlow-condensed ^5.3.1 — fontes da landing
- eslint ^8 + eslint-config-next 14.2.21 — lint

### Test Coverage
- **Test Directories**: nenhum
- **Test Frameworks**: nenhum (sem Jest/Vitest/Playwright/Cypress; `scripts` = dev/build/start/lint)
- **Coverage Config**: absent

### Code Quality Indicators
- **Linting**: ESLint `next/core-web-vitals` em `.eslintrc.json`; 16 `eslint-disable` no `src/`; sem Prettier.
- **CI/CD**: `.github/workflows/deploy.yml` (push em `main` → lint → build Docker → GCR → Cloud Run); caminho manual `cloudbuild.yaml` + `scripts/deploy.sh` (sem lint).
- **Documentation**: `README.md`, `CLAUDE.md` extenso (parcialmente desatualizado: cita register/forgot-password/connect-apps que não existem mais); comentários explicativos de "por quê" bons em `apiClient.ts`, `next.config.js`, `Dockerfile`, callbacks.

### Technical Debt Signals
- Tokens JWT entregues na query string do callback Google (`src/app/auth/google/callback/page.tsx` linhas 44-46) e guardados em `localStorage` (`src/shared/lib/apiClient.ts`).
- Lógica de refresh duplicada entre `apiClient` e `runmidApiClient` e fila `failedQueue`/`isRefreshing` compartilhada entre os dois (`src/shared/lib/apiClient.ts`).
- Refresh `POST /api/auth/refresh` documentado no próprio código como 404 em produção (comentário em `apiClient.ts`, interceptor do `runmidApiClient`).
- `chatApiClient` não faz refresh nem redirect em 401.
- Respostas do chat convertidas em HTML e renderizadas com `dangerouslySetInnerHTML` (`src/features/chat/hooks/useChat.ts` ~60-85, `MessageBubble.tsx`), mitigado por allowlist de URLs YouTube e `escapeHtml`.
- Perfil do usuário derivado só do payload do JWT, sem endpoint (`src/features/auth/services/authApi.ts`, `createdAt` = agora).
- Client ID Strava divergente entre `cloudbuild.yaml` (263776) e `scripts/deploy.sh` (165299); URLs de auth/chat em regiões diferentes entre os dois caminhos.
- Sem testes automatizados; sem error boundary global.
- `apiClient` e `backofficeApiClient` declarados sem uso.
- Módulo `integration-alert` e alterações em `Chat.tsx`, `portal-trainer/*`, `globals.css`, `tailwind.config.ts` ainda não commitados.
- `CLAUDE.md` desatualizado em relação às rotas reais.

## Handoff Summary
- **Intent-relevant finding**: o app atual não tem nada nativo — é um PWA Next.js 100% client-side cujo contrato com o backend está todo em 5 clientes axios (`src/shared/lib/apiClient.ts`) e nos `services/*Api.ts` de cada feature; o fluxo do corredor é login OAuth (Google/Strava/Garmin, sem senha; `src/features/auth/components/LoginPage.tsx`) → callback grava tokens e checa `GET /api/v1/training/profile` → `/onboarding` se não houver perfil → `/chat` (tela inicial, com menu lateral para Chat, Plano de treino `/group` e Eventos `/events`, `src/features/chat/components/Sidebar/Sidebar.tsx` linhas 84-106). Isso é o que a reescrita Flutter precisa reproduzir.
- **Risks / follow-up**: (1) o brief cita Capacitor, mas não há Capacitor no repo — a reescrita parte de um PWA; (2) refresh de token quebrado em produção e tokens via URL/localStorage precisam de desenho novo no Flutter (armazenamento seguro, deep links); (3) `/training` (dashboard/semana/histórico Strava) existe mas não está no menu lateral, só alcançável por URL/FAB; (4) módulos `landing`, `waitlist` (parte da landing) e `portal-*` estão fora do escopo da reescrita Flutter; (5) o domínio de produção `runmind.com.br` hoje só mostra a landing/lista de espera (`src/shared/lib/frontendHost.ts`), lançamento previsto em `2027-01-04` (`src/features/waitlist/launch.ts`).
