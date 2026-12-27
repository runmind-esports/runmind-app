# Estrutura de Código — runmid-app

## Árvore de alto nível

```
src/
  app/            rotas App Router (38 arquivos): páginas finas, layouts com guarda de auth, callbacks OAuth
  features/       27 módulos de feature (barrel index.ts): components/ hooks/ services/ types/ utils/ i18n/
  shared/         apiClient.ts, frontendHost.ts, pwaInstall.ts, featureFlags.ts, useTheme, useUserProfile, QueryProvider, ThemeProvider
  components/     ui/ (avatar, button, card, scroll-area, shimmer, textarea) + InstallPWAButton, RegisterSW
  lib/utils.ts    cn(), generateId()
public/           manifest.json, sw.js, icons/, brand/, images/
scripts/deploy.sh deploy manual / dev local
.github/workflows/deploy.yml  CI/CD
.planning/, Product-Definition/, docs/  documentação de processo e produto (não código)
```

Cerca de 23 mil linhas versionadas em `src/` (mais o módulo `integration-alert`, ainda não commitado). Maiores arquivos: `portal-coaching/components/TrainerPortal.tsx` (440), `settings/components/PlansSection.tsx` (431), `shared/lib/apiClient.ts` (354), `app/auth/strava/callback/page.tsx` (260), `chat/hooks/useChat.ts` (275).

## Mapa de rotas (`src/app`)

| Rota | Arquivo | Feature | Observação |
|---|---|---|---|
| `/` | `page.tsx` (server) | landing | JSON-LD com CNPJ; `showLogin` falso em produção |
| `/login` | `(auth)/login/page.tsx` | auth | redireciona para `/` em produção |
| `/auth/google/callback` | `auth/google/callback/page.tsx` | auth | tokens na query; trata marcadores de reauth |
| `/auth/strava/callback` | `auth/strava/callback/page.tsx` | strava/auth | login ou conexão; valida `state` |
| `/auth/garmin/callback` | `auth/garmin/callback/page.tsx` | garmin | |
| `/onboarding` | `onboarding/page.tsx` | onboarding | `Suspense` |
| `/chat` | `chat/page.tsx` | chat | tela inicial; checa perfil |
| `/group` | `group/{layout,page}.tsx` | my-group | layout com guarda de auth |
| `/events` | `events/{layout,page}.tsx` | events | layout com guarda de auth |
| `/training`, `/training/week`, `/training/history`, `/training/history/[id]`, `/training/workout/[id]` | `training/*` | training | `TrainingLayout` com abas inferiores e FAB |
| `/settings` | `settings/page.tsx` | settings + runPoints, subscription, whatsapp-*, account | abas por `?tab=` |
| `/terms`, `/privacy`, `/data-deletion` | páginas estáticas | — | |
| `/portal`, `/portal/login` | `portal/*` | portal-auth | redireciona por papel (`trainer` → `/portal/trainer`) |
| `/portal/(admin)/{accounts,events,promo-codes,waitlist}` | `portal/(admin)/*` | portal-* | fora do escopo Flutter |
| `/portal/trainer/{,groups,groups/[id],triage,exceptions}` | `portal/trainer/*` | portal-trainer / portal-coaching | fora do escopo Flutter |

## Padrão de módulo de feature

`features/<nome>/index.ts` reexporta com divisores `// Components`, `// Hooks`, `// Services`, `// Types`. Serviços são objetos literais (`chatApi.sendMessage()`) que usam o cliente axios certo e devolvem `response.data`. Hooks combinam React Query/estado local e devolvem `{ estado, ações }`. Exceção: `waitlist` tem `waitlistApi.ts`, `waitlist.schema.ts` e `launch.ts` na raiz do módulo.

## Classificação de arquivos

| Categoria | Onde |
|---|---|
| Model/Entity (tipos, DTOs, schemas) | `features/*/types/*`, `waitlist/waitlist.schema.ts`, `chat/services/chatApi.ts` (tipos Api*) |
| Controller/Handler (páginas, rotas) | `src/app/**/page.tsx`, `layout.tsx` |
| Service | `features/*/services/*Api.ts` |
| Hooks de estado (casos de uso no cliente) | `features/*/hooks/*` |
| Utility | `src/lib/utils.ts`, `features/*/utils/*`, `shared/lib/frontendHost.ts`, `shared/lib/pwaInstall.ts` |
| Configuration | `shared/config/featureFlags.ts`, `next.config.js`, `tailwind.config.ts`, `tsconfig.json`, `components.json` |
| Middleware | interceptores em `shared/lib/apiClient.ts`; guardas de auth nos layouts |
| Static/Asset | `public/*`, `app/globals.css`, `onboarding/components/AhaMomentScreen.module.css`, `onboarding/assets/*` |
| Test / Migration | nenhum |

## Armazenamento no navegador

| Chave | Tipo | Dono |
|---|---|---|
| `runmind_access_token`, `runmind_refresh_token`, `runmind_username` | localStorage | `shared/lib/apiClient.ts` |
| `runmind_portal_access_token` | localStorage | `shared/lib/apiClient.ts` (portal) |
| `runmind-theme` | localStorage | `shared/hooks/useTheme.ts`, script em `app/layout.tsx` |
| `runmind_integration_alert_dismissed` | localStorage | `integration-alert/hooks/useIntegrationAlert.ts` |
| `strava_oauth_state` | storage | `strava/utils/oauth.ts` |
| marcadores de desvincular WhatsApp / excluir conta pendentes | sessionStorage | `whatsapp-device`, `account`, callbacks |

## Convenções

Ver `CLAUDE.md` (nomes PascalCase/camelCase, aspas simples, sem ponto e vírgula, 2 espaços, `export function`, `'use client'`, alias `@/*`). Identificadores e comentários em inglês; textos de UI e mensagens de erro em pt-BR; tipos do domínio de treino às vezes em português (`DiaTreino`, `SemanaTreino`, `GrupoInfo`, `teste3kmSegundos`).
