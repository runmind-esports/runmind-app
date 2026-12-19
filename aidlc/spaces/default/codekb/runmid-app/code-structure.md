# Estrutura de Código — runmid-app

## Organização de Pacotes/Módulos

Aplicação única (sem workspaces). Estrutura sob `src/`:

```
src/
├── app/            # Next.js App Router — rotas/páginas (thin, delegam para features)
├── components/     # Primitivos de UI compartilhados (ui/) + PWA (InstallPWAButton, RegisterSW)
├── features/       # 17 módulos de domínio (ver abaixo)
├── lib/            # Utilitário único: cn() em utils.ts
└── shared/         # Infra cross-cutting: apiClient, providers, hooks, config
```

### Rotas (`src/app/`)

| Rota | Arquivo | Propósito |
|---|---|---|
| `/` | `app/page.tsx` | Landing page (estática, 1094 linhas, sem API calls) |
| `/(auth)/login` | `app/(auth)/login/page.tsx` | Login do consumidor |
| `/(auth)/signup` | — (não encontrado arquivo dedicado; ver onboarding) | — |
| `/(auth)/forgot-password` | `app/(auth)/forgot-password/page.tsx`* | Recuperação de senha |
| `/(auth)/connect-apps` | `app/(auth)/connect-apps/page.tsx`* | Conectar Strava/Google |
| `/auth/google/callback` | `app/auth/google/callback/page.tsx` | OAuth callback Google |
| `/auth/strava/callback` | `app/auth/strava/callback/page.tsx` | OAuth callback Strava |
| `/chat` | `app/chat/page.tsx` | Interface de chat com a IA |
| `/onboarding` | `app/onboarding/page.tsx` | Fluxo multi-step de perfil do corredor |
| `/training`, `/training/week`, `/training/history`, `/training/history/[id]`, `/training/workout/[id]` | `app/training/*` | Telas de treino (dashboard/semana/histórico/workout) |
| `/settings` | `app/settings/page.tsx` | Configurações e integrações |
| `/data-deletion`, `/privacy`, `/terms` | `app/{data-deletion,privacy,terms}/page.tsx` | Páginas legais/LGPD |
| `/portal` | `app/portal/page.tsx` | Redirecionamento condicional por papel |
| `/portal/login` | `app/portal/login/page.tsx` | Login do portal (admin/trainer) |
| `/portal/trainer` | `app/portal/trainer/page.tsx` | Portal do treinador (guard de papel `trainer`) |
| `/portal/promo-codes` | `app/portal/(admin)/promo-codes/page.tsx` | Admin: códigos promocionais (guard de papel `admin`, via layout) |
| `/portal/accounts` | `app/portal/(admin)/accounts/page.tsx` | Admin: contas do portal (guard de papel `admin`, via layout) |

*arquivos não lidos linha a linha (skimmed), apenas confirmados por listagem de diretório.

### Módulos de Domínio (`src/features/*`)

| Módulo | Propósito | Padrão de estado |
|---|---|---|
| `auth` | Login social, perfil, tokens do consumidor | `useState` manual |
| `chat` | Conversas, mensagens, projetos, anexos de imagem | `useState`/`useCallback` manual |
| `onboarding` | Formulário multi-step de perfil do corredor, geração de planilha | `useState` manual |
| `strava` | OAuth Strava, atividades, estatísticas (chamada direta à API pública) | React Query |
| `google-health` | OAuth Google Health, status de conexão | React Query |
| `whatsapp-cta` | CTA/QR code para vincular WhatsApp | React Query |
| `whatsapp-device` | Gestão do dispositivo WhatsApp vinculado (limite 1) | React Query |
| `training` | Dashboard, histórico, semana, workout (consome `strava`) | React Query (infinite) |
| `account` | Exclusão de conta (LGPD) | `useState` manual |
| `subscription` | Planos, checkout, portal de billing, tier do usuário | React Query |
| `promoCode` | Validação de código promocional no checkout do consumidor | `useState` manual |
| `runPoints` | Status de "mana"/RunPoints, gráficos de consumo | React Query |
| `settings` | Seções de configurações e integrações (agrega outras features) | — (componentes de composição) |
| **`portal-auth`** | Login do portal, sidebar, papel/role | `useState` manual |
| **`portal-coaching`** | Perfis de coaching, regras, atletas, overrides — **núcleo desta intent** | React Query |
| **`portal-accounts`** | CRUD de contas do portal (admin) | React Query |
| **`portal-promo-codes`** | CRUD de códigos promocionais (admin) | React Query |

### Padrão de Módulo (convenção observada em todos os 17)

```
features/<nome>/
├── components/     # *.tsx, PascalCase
├── hooks/          # use*.ts
├── services/        # *Api.ts — funções que retornam response.data
├── types/          # *.types.ts ou index.ts
├── i18n/           # (apenas onboarding, whatsapp-cta, whatsapp-device)
├── assets/         # (apenas onboarding)
├── utils/          # (apenas chat, strava, training)
└── index.ts        # barrel — único ponto de import para outras features
```

## Classificação de Arquivos (amostra representativa)

- **Service/API**: `coachingApi.ts`, `portalAuthApi.ts`, `portalAccountsApi.ts`, `promoCodeAdminApi.ts`, `chatApi.ts`, `stravaActivitiesApi.ts`, `accountApi.ts` — todos seguem o padrão "objeto literal com métodos async, retorna `data` desembrulhado do Axios".
- **Hook/Orquestração de estado**: `useCoaching.ts`, `usePortalAuth.ts`, `usePortalAccountsAdmin.ts`, `usePromoCodesAdmin.ts` — encapsulam React Query + tratamento de erro em português.
- **Componente de composição (Controller-like)**: `TrainerPortal.tsx` — orquestra múltiplos hooks e modais, é o maior componente do domínio do portal (440 linhas).
- **Componente de apresentação**: `RuleCard.tsx` — puramente apresentacional, recebe `rule` + callbacks.
- **Model/Type**: `coaching.types.ts`, `portal-account.types.ts`, `promo-code-admin.types.ts` — interfaces TypeScript simples, sem classes nem ORMs (não há camada de persistência no frontend).
- **Middleware/Guard**: lógica de guarda de rota embutida nos próprios componentes de página (`PortalAdminLayout`, `PortalTrainerPage`) via `useEffect` + `router.replace` — não há middleware do Next.js (`middleware.ts`) identificado na raiz.
- **Configuration**: `featureFlags.ts` (único, com uma flag `GOOGLE_INTEGRATION_ENABLED`), `apiClient.ts` (configuração centralizada de clientes HTTP).
- **Utility/Helper**: `src/lib/utils.ts` (`cn()`), `training/utils/formatters.ts`, `chat/utils/imageValidation.ts`.
- **Static/Asset**: `src/app/globals.css`, `public/*` (ícones PWA, manifest).

## Padrões de Código Observados

- Barrel exports (`index.ts`) como única superfície pública de cada feature — imports entre features usam `@/features/<nome>` (nunca caminho profundo).
- Helper `errorMessage(err, fallback)` reimplementado de forma idêntica em `useCoaching.ts`, `usePortalAccountsAdmin.ts`, `usePromoCodesAdmin.ts` — candidato a extração para `shared/` (duplicação, não abstraído).
- Decodificação de JWT client-side (`decodeJwtPayload`/`isTokenExpired`) duplicada entre `auth/services/authApi.ts` e `portal-auth/services/portalAuthApi.ts`.
- Nomenclatura de query keys centralizada por feature (`coachingKeys`, `portalAccountsKeys`) como objeto exportado — padrão consistente para novas features de React Query.
