# Arquitetura — runmid-app

## Architecture Analysis

### System Overview

`runmid-app` é um frontend Next.js 14 (App Router) client-heavy: quase todos os componentes são `'use client'` e a aplicação não faz data-fetching no servidor — todo o estado de servidor passa por clientes Axios dedicados, chamando múltiplos microsserviços backend independentes (não há backend monolítico). O app é empacotado como um único container Docker (`output: standalone`) e servido no Google Cloud Run.

### Architectural Style

**Monolito frontend modular (feature-based), consumindo múltiplos microsserviços backend via REST** — com evidência:

- Um único `package.json`/deploy (`runmind-app`), sem workspaces internos — não é um monorepo de múltiplos pacotes.
- Organização por domínio funcional em `src/features/*`, cada um com seu próprio `components/`, `hooks/`, `services/`, `types/`, exportados por um barrel `index.ts` — típico de "feature-sliced"/"screaming architecture", não de camadas técnicas globais.
- Seis instâncias Axios distintas em `src/shared/lib/apiClient.ts`, cada uma apontando para um backend/propósito diferente (`runmid-api`, `cara-cracha` auth, `chat-agent`, backoffice, portal) — evidência de arquitetura de microsserviços no lado do servidor, consumida por um único frontend.
- Uma exceção notável: `stravaActivitiesApi.ts` chama a API pública da Strava **diretamente via `fetch`**, não através de um client Axios interno — um padrão de integração externa direta, não um BFF/proxy.

### Component Relationships

```mermaid
flowchart TB
    subgraph Frontend["runmid-app (Next.js 14 App Router)"]
        AppRoutes["src/app/* (rotas/páginas)"]
        Features["src/features/* (17 módulos de domínio)"]
        Shared["src/shared/lib/apiClient.ts (6 clientes Axios)"]
        UI["src/components/ui/* (primitivos Radix)"]
        AppRoutes --> Features
        Features --> Shared
        Features --> UI
    end

    subgraph PortalDomain["Domínio do Portal (foco desta intent)"]
        PortalAuth["portal-auth"]
        PortalCoaching["portal-coaching"]
        PortalAccounts["portal-accounts"]
        PortalPromoCodes["portal-promo-codes"]
    end
    Features --- PortalDomain

    Shared -->|"portalApiClient\ntoken: runmind_portal_access_token"| RunmidAPI
    Shared -->|"apiClient / runmidApiClient\ntoken: runmind_access_token"| RunmidAPI["runmid-api (Go)"]
    Shared -->|"authApiClient"| CaraCracha["cara-cracha (auth service)"]
    Shared -->|"chatApiClient"| ChatAgent["chat-agent"]
    Shared -->|"backofficeApiClient"| Backoffice["backoffice (mana analytics)"]
    Features -->|"fetch() direto"| StravaExt["Strava API pública (strava.com/api/v3)"]
```

### Data Flow

1. **Autenticação do consumidor**: login social (Google/Strava) → `runmid-api` emite JWT (`access`/`refresh`) → `tokenStorage` grava em `localStorage` → interceptor de requisição injeta `Authorization: Bearer` em cada chamada → interceptor de resposta tenta refresh silencioso em 401 (exceto no código `REAUTH_REQUIRED`, tratado como gate deliberado, não sessão expirada).
2. **Autenticação do portal**: login com email/senha (`portalApiClient.post('/api/v1/portal/auth/login')`) → token único de 7 dias, sem refresh → papel (`admin`/`trainer`) decodificado do JWT no cliente → roteamento condicional por papel em `PortalAdminLayout` e `PortalTrainerPage`.
3. **Coaching (estado atual)**: `TrainerPortal` busca perfis (`useCoachingProfiles`) e atletas (`useCoachingAthletes`) via React Query → seleção de atleta dispara `useAthleteDetail(userId)` → mutações (criar/editar/excluir regra, atribuir perfil) invalidam as queries relacionadas para refletir no UI.
4. **Dados de treino**: hooks de `training`/`strava` buscam token de acesso Strava via `runmidApiClient`, depois chamam a API pública da Strava diretamente.

### Key Design Decisions

- **Separação total de identidade entre consumidor e portal**: chaves de `localStorage` e clientes Axios distintos (`tokenStorage` vs `portalTokenStorage`) evitam colisão entre as duas bases de usuário — decisão explícita documentada em comentário no código.
- **Sem SSR/data-fetching no servidor**: toda a aplicação é client-rendered dentro do shell do App Router; não há Route Handlers nem Server Actions identificados — API calls acontecem 100% no browser.
- **React Query como única fonte de estado de servidor** nas features mais recentes (portal-coaching, portal-accounts, portal-promo-codes, subscription), enquanto features mais antigas (chat) usam `useState`/`useCallback` manual — uma divergência de padrão entre gerações de código.

### Improvement Opportunities

- **Navegação do portal fragmentada**: não há um shell único que una admin e trainer (ver `code-quality-assessment.md`); a intent precisa decidir se o Portal do Treinador ganha sua própria navegação lateral com as quatro novas áreas (classificação, planos, segurança, exceções) ou se reaproveita a estrutura de abas já existente em `TrainerPortal.tsx`.
- **Nenhum contrato de API existe ainda** para classificação automática, planos de 12 semanas, sinais clínicos ou fila de exceções — a arquitetura de serviço (`coachingApi.ts` + `useCoaching.ts` + React Query) é o padrão a replicar, mas os endpoints do backend ainda precisam ser desenhados em conjunto com `runmid-api`.
- **Padrão de erro consistente já estabelecido** (`errorMessage()` helper extraindo `err.response.data.error` de `AxiosError`, com fallback em português) — deve ser reaproveitado pelos novos hooks.

## Interaction Diagrams

### Fluxo atual: treinador ajusta regra de um atleta (TrainerPortal)

```mermaid
sequenceDiagram
    actor Trainer as Treinador (browser)
    participant Portal as TrainerPortal.tsx
    participant Hook as useAthleteDetail (useCoaching.ts)
    participant RQ as React Query Cache
    participant API as coachingApi.ts
    participant Backend as runmid-api (/api/v1/trainer/*)

    Trainer->>Portal: Seleciona atleta na lista
    Portal->>Hook: useAthleteDetail(userId)
    Hook->>RQ: useQuery(coachingKeys.athlete(userId))
    RQ->>API: coachingApi.getAthlete(userId)
    API->>Backend: GET /api/v1/trainer/athletes/{userId}
    Backend-->>API: AthleteDetail (perfil + overrides)
    API-->>RQ: dados do atleta
    RQ-->>Portal: athlete, isLoading=false

    Trainer->>Portal: Clica "Editar" numa regra, salva
    Portal->>Hook: updateRule({id, input})
    Hook->>API: coachingApi.updateRule(id, input)
    API->>Backend: PATCH /api/v1/trainer/rules/{id}
    Backend-->>API: Rule atualizada
    API-->>Hook: onSuccess
    Hook->>RQ: invalidateQueries(athlete + athletes)
    RQ->>Portal: refetch automático, UI atualizada
```

### Fluxo atual: login do portal com roteamento por papel

```mermaid
sequenceDiagram
    actor User as Usuário do portal
    participant LoginPage as PortalLoginPage
    participant Hook as usePortalAuth
    participant API as portalAuthApi
    participant Backend as runmid-api
    participant Layout as PortalAdminLayout / PortalTrainerPage

    User->>LoginPage: submete email/senha
    LoginPage->>Hook: login({email, password})
    Hook->>API: portalAuthApi.login(input)
    API->>Backend: POST /api/v1/portal/auth/login
    Backend-->>API: {accessToken} (JWT 7 dias, claim role)
    API->>API: portalTokenStorage.setAccessToken(token)
    Hook->>Hook: role = decodeJwtPayload(token).role
    Hook->>LoginPage: router.push(role === 'trainer' ? '/portal/trainer' : '/portal/promo-codes')
    LoginPage->>Layout: navegação client-side
    Layout->>Layout: verifica isAuthenticated && role esperado
    alt papel incorreto ou não autenticado
        Layout->>LoginPage: router.replace('/portal/login')
    end
```

### Fluxo faltante (a ser desenhado pela intent): aprovação de plano + triagem de segurança

Não existe hoje nenhum fluxo equivalente no código para classificação automática, aprovação de plano de 12 semanas, triagem de sinais clínicos, ou fila de exceções — o diagrama acima de "login + navegação por papel" e o de "editar regra via React Query + invalidação" são os únicos padrões arquiteturais reutilizáveis que a fase de design (inception/construction) deve seguir para as novas telas.
