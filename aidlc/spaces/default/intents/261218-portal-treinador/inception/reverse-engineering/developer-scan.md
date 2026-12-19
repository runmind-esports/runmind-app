# Developer Code Scan — runmid-app

## Developer Code Scan Results

### Scan Coverage

- **Analyzed deeply**:
  - `package.json`, `next.config.js`, `tsconfig.json`, `.eslintrc.json`, `tailwind.config.ts`, `components.json`
  - `Dockerfile`, `cloudbuild.yaml`, `.github/workflows/deploy.yml`, `scripts/deploy.sh`
  - `src/app/` (todas as rotas, layouts e route groups, incluindo `src/app/portal/`)
  - `src/shared/lib/apiClient.ts`, `src/shared/providers/QueryProvider.tsx`, `src/shared/providers/ThemeProvider.tsx`, `src/shared/hooks/`, `src/shared/config/featureFlags.ts`
  - `src/features/portal-auth/` (components, hooks, services, types — completo)
  - `src/features/portal-coaching/` (components, hooks, services, types — completo, incluindo `TrainerPortal.tsx` e `RuleCard.tsx` linha a linha)
  - `src/features/portal-accounts/` (services, hooks, types completo)
  - `src/features/portal-promo-codes/` (services, types completo)
  - `src/features/auth/services/authApi.ts`, `src/features/chat/services/chatApi.ts`, `src/features/strava/services/stravaActivitiesApi.ts`, `src/features/strava/services/stravaApi.ts` (endpoints)
  - `src/features/account/services/accountApi.ts` (completo, incluindo comentário de débito técnico)
  - `src/lib/utils.ts`, `src/components/ui/button.tsx`
  - `.gitignore`, `.planning/PROJECT.md` (contexto histórico de milestone)

- **Skimmed only**:
  - `src/features/chat/` (restante: componentes de UI, Sidebar, hooks além de chatApi/projectsApi — inventariados via barrel `index.ts` e grep de endpoints, não lidos arquivo a arquivo)
  - `src/features/training/` (inventariado via `index.ts` e um hook representativo `useInfiniteActivities.ts`)
  - `src/features/onboarding/`, `src/features/whatsapp-cta/`, `src/features/whatsapp-device/`, `src/features/google-health/`, `src/features/subscription/`, `src/features/promoCode/`, `src/features/runPoints/`, `src/features/settings/` (inventariados via `index.ts` barrel + grep de chamadas de API; tipos e componentes individuais não lidos linha a linha)
  - `src/components/ui/` (restante dos primitivos Radix além de `button.tsx` — identificados por nome de arquivo)
  - `public/manifest.json`, `public/sw.js` (PWA — conferidos por nome/conteúdo superficial)
  - `docs/` (`UI-SPEC-social-login.md`, `promo-codes-plan.md`, `google-health-api-openapi.json` — notados por título/propósito, não lidos integralmente)
  - `.planning/` (demais arquivos: `ROADMAP.md`, `REQUIREMENTS.md`, `STATE.md`, `codebase/`, `phases/`, `fixes/`, `quick/`, `research/` — artefatos de outra ferramenta de planejamento (GSD), não é código da aplicação; notados apenas por presença)
  - `Product-Definition/` (artefatos de discovery de outra ferramenta — notados por presença)

- **Left out**:
  - `node_modules/`
  - `.next/`
  - `.git/`
  - `.claude/`, `.kiro/`, `.codex/`, `.cursor/`, `.opencode/`, `.aidlc/`, `aidlc/` (per escopo da tarefa)
  - `.idea/`, `.agents/`, `.junie/`, `.qwen/` (caches/config de IDE e ferramentas)
  - `tsconfig.tsbuildinfo` (build cache)
  - Binários/estáticos sem relevância de código: `connect-iq-tile.png`, `strava_icon.png`, `*.pdf`, `*.pptx.pdf`, `runmind_brand.html`, `runmind_landing.html` (arquivos temporários/legados explicitamente ignorados por `.gitignore`)

### Packages Found

- `runmid-app` — aplicação única (monopackage, sem workspaces) — TypeScript/Next.js — frontend Next.js 14 App Router servindo o produto RunMind (consumidor + chat + portal do treinador/admin)

### Build System

- **Type**: npm (lockfile `package-lock.json`), orquestrado pelo compilador do Next.js (SWC)
- **Config Files**: `package.json`, `next.config.js`, `tsconfig.json`, `postcss.config.js`, `tailwind.config.ts`, `.eslintrc.json`, `Dockerfile`, `cloudbuild.yaml`, `.github/workflows/deploy.yml`
- **Build Dependencies**: aplicação única sem dependências internas de pacote-a-pacote; dependências são todas externas via npm (ver `technology-stack.md`)

### APIs Discovered

- **Axios HTTP clients internos (`src/shared/lib/apiClient.ts`)** — 6 instâncias, cada uma consumindo um backend/propósito diferente:
  - `apiClient` → `NEXT_PUBLIC_API_URL` (genérico, com refresh de token)
  - `authApiClient` → `NEXT_PUBLIC_AUTH_API_URL` (cara-cracha, usado só para `/api/auth/refresh`)
  - `runmidApiClient` → `NEXT_PUBLIC_RUNMID_API_URL` (atividades, Strava, perfil, conta, WhatsApp, Google Health, assinatura — com refresh de token e tratamento especial de `REAUTH_REQUIRED`)
  - `chatApiClient` → `NEXT_PUBLIC_CHAT_API_URL` (chat/mana, sem redirect automático de auth)
  - `backofficeApiClient` → `NEXT_PUBLIC_BACKOFFICE_API_URL` (analytics de mana)
  - `portalApiClient` → `NEXT_PUBLIC_RUNMID_API_URL` (portal do treinador/admin, token separado de 7 dias, sem fluxo de refresh)
- **Endpoints internos consumidos** (contagem por serviço, ver `api-documentation.md` para contratos completos): ~45 endpoints REST distintos através de 16 módulos de serviço (`*Api.ts`)
- **Integração externa direta**: `stravaActivitiesApi.ts` chama `https://www.strava.com/api/v3` diretamente via `fetch` (não via axios client), usando um access token obtido de `runmidApiClient`
- **Páginas Next.js (rotas de arquivo)**: ~24 rotas de página sob `src/app/` (App Router), incluindo o grupo de rotas `(admin)` do portal

### Frameworks & Libraries

- Next.js 14.2.21 (App Router, `output: standalone`)
- React 18, React DOM 18
- TypeScript 5.x (strict mode, ES2022 target)
- Tailwind CSS 3.4.1 + `tailwindcss-animate` implícito via `tailwind.config.ts` (dark mode `class`)
- `@tanstack/react-query` 5.90.21 (estado de servidor)
- `axios` 1.13.6 (HTTP)
- `react-hook-form` 7.71.2 + `@hookform/resolvers` 5.2.2 + `zod` 4.3.6 (formulários/validação)
- Radix UI (`react-avatar`, `react-scroll-area`, `react-slot`) — primitivos acessíveis
- `class-variance-authority`, `clsx`, `tailwind-merge` — utilitários de estilo
- `lucide-react` 0.312.0 — ícones
- `qrcode.react` 4.2.0 — geração de QR code (fluxo WhatsApp)
- ESLint 8 + `eslint-config-next` 14.2.21

### Test Coverage

- **Test Directories**: nenhum encontrado em todo o repositório (`*.test.*`, `*.spec.*` — zero resultados)
- **Test Frameworks**: nenhum configurado (sem Jest, Vitest, Playwright, Cypress no `package.json` ou configs na raiz)
- **Coverage Config**: ausente

### Code Quality Indicators

- **Linting**: ESLint com `eslint-config-next/core-web-vitals` (`.eslintrc.json`), executado como etapa obrigatória no pipeline CI (`.github/workflows/deploy.yml` roda `npm run lint` antes do build/deploy)
- **CI/CD**: dois pipelines paralelos de deploy coexistem — `.github/workflows/deploy.yml` (GitHub Actions, gatilho em push para `main`, com lint, build Docker multi-arg e deploy no Cloud Run) e `cloudbuild.yaml` (Google Cloud Build, sem etapa de lint, usado por `scripts/deploy.sh prod` para build local + push + deploy manual)
- **Documentation**: `README.md` mínimo; `CLAUDE.md` extenso na raiz (visão geral do projeto, comandos, arquitetura) mas desatualizado em partes (ver Débitos Técnicos); comentários JSDoc raros, concentrados em `accountApi.ts` e `apiClient.ts` (explicando decisões não óbvias)

### Technical Debt Signals

- **Backend ainda não implementado para endpoint já codificado**: `accountApi.ts` chama `DELETE /api/v1/users/me`, documentado em comentário como inexistente no backend `runmid-api` (frontend construído à frente do backend) — risco de 404 em produção até o backend implementar a rota
- **Dois pipelines de deploy divergentes**: `cloudbuild.yaml` não passa `NEXT_PUBLIC_BACKOFFICE_API_URL` como build-arg enquanto `.github/workflows/deploy.yml` passa — risco de a URL do backoffice ficar vazia (`''`) dependendo de qual pipeline é usado para o build
- **`CLAUDE.md` desatualizado**: descreve features (`auth`, `chat`, `strava`, `settings`) como sendo os únicos módulos de `src/features/`, mas o repositório real contém 17 módulos de feature, incluindo todo o domínio `portal-*` (foco desta intent) e `training`, `account`, `subscription`, `promoCode`, `runPoints`, `whatsapp-*`, `google-health` — não documentados ali. Também descreve a landing page (`/`) como consumindo "Big Numbers via `runmidApiClient` existente", mas `src/app/page.tsx` atual (1094 linhas) não faz nenhuma chamada de API — é inteiramente estático
- **Navegação do portal incompleta**: `PortalSidebar.tsx` (usado pelo layout `(admin)`) só lista "Códigos promocionais" e "Usuários" — não há link de navegação para `/portal/trainer`, que é acessado apenas por redirecionamento automático pós-login baseado no `role` do JWT. Não há navegação cruzada entre o papel admin e o papel trainer
- **Zero cobertura de testes automatizados** em um repositório de produção com ~140 arquivos `.tsx`/`.ts` em `src/` — nenhum arquivo de teste, nenhum framework configurado
- **Sem ambiente de staging documentado**: `cloudbuild.yaml` e `deploy.yml` fazem deploy direto em produção (`runmind-app`/Cloud Run) sem gate de ambiente intermediário
- **Nomeação inconsistente de módulo**: `promoCode` (camelCase) ao lado de `portal-promo-codes` e `portal-accounts` (kebab-case) quebra a convenção de nomenclatura kebab-case descrita em `CLAUDE.md`/convenções do projeto
- **Decodificação de JWT duplicada**: `decodeJwtPayload`/`isTokenExpired` estão implementados de forma quase idêntica em `src/features/auth/services/authApi.ts` e `src/features/portal-auth/services/portalAuthApi.ts` (duplicação de lógica entre os dois domínios de autenticação, consumidor e portal)

## Handoff Summary

- **Intent-relevant finding**: o domínio `portal-coaching` (`src/features/portal-coaching/`) já implementa perfis de coaching (`CoachingProfile`), regras (`Rule`, com `status: 'ok' | 'review'` e fluxo de confirmação), atribuição manual de perfil por atleta (`AthleteDetail.profile`, dropdown em `TrainerPortal.tsx` linha 358-371) e ajustes/overrides por atleta. Isso cobre exatamente a base dita "já existente" na descrição da intent (login do portal, CRUD de usuário do portal, editor de regras/perfil, atribuição manual de grupo). O que a intent pede de novo — classificação automática do corredor, aprovação de planos de 12 semanas por grupo, triagem de sinais clínicos de segurança, e fila consolidada de exceções — **não existe em nenhum lugar do código atual**: não há tipo, serviço, hook ou componente relacionado a "classificação automática", "plano de treino", "sinal clínico"/"segurança" ou "fila de exceções" em todo `src/`. `coachingApi.ts` expõe apenas CRUD de perfis/regras/atletas; não há endpoint de plano de treino de 12 semanas nem de triagem de segurança.
- **Risks / follow-up**: (1) o backend que sustenta `portalApiClient` (`runmid-api`, via `/api/v1/trainer/*` e `/api/v1/admin/*`) precisará de novos endpoints para classificação, planos e exceções — nenhum contrato existe hoje para isso; (2) a navegação do portal (`PortalSidebar.tsx`) precisará ganhar entradas para as novas telas do treinador, e hoje não tem nem a aba "Trainer" existente; (3) o padrão de autenticação do portal (`portalTokenStorage`, token de 7 dias sem refresh) deve ser reaproveitado para as novas telas, mantendo a separação de identidade do token do consumidor; (4) replicar o padrão já estabelecido em `useCoaching.ts` (React Query + mutações com invalidação de cache) para os novos hooks de classificação/planos/exceções manterá consistência arquitetural.
