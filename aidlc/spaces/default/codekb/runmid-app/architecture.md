# Arquitetura — runmid-app

## Architecture Analysis

### System Overview

Aplicação Next.js 14 (App Router) servida como container `standalone` no Cloud Run (`runmind-app`, `us-central1`). Quase tudo é client-side (`'use client'`): as páginas em `src/app/` são finas e delegam para módulos de `src/features/`. Os dados vêm de serviços de backend separados, acessados por clientes axios em `src/shared/lib/apiClient.ts`. Para o celular, o app é instalado como **PWA** (`public/manifest.json`, `public/sw.js`, `InstallPWAButton`); não existe camada Capacitor/nativa neste repo.

As únicas partes renderizadas no servidor são `src/app/page.tsx` (landing, lê o header `host`) e `src/app/(auth)/login/page.tsx` (redireciona para `/` no domínio de produção).

### Architectural Style

Frontend monolítico modular (**feature modules** com barrel `index.ts`) consumindo um backend de **microsserviços**:

- `runmid-api` (Go, Cloud Run) — núcleo: OAuth, perfil, grupo, eventos, integrações, assinatura, WhatsApp, portal.
- `chat-agent` — chat com IA, projetos, mana.
- `cara-cracha` — serviço de auth, usado só para `POST /api/auth/refresh`.
- Strava API — chamada direta do navegador para atividades.

Evidência: cinco `axios.create` com `baseURL` distintos em `apiClient.ts`; nenhuma rota `src/app/api/`.

### Component Relationships

```mermaid
flowchart LR
  subgraph Browser["Navegador / PWA"]
    Pages["src/app (rotas finas)"]
    Features["src/features/* (27 módulos)"]
    UI["src/components/ui"]
    Shared["src/shared (apiClient, providers, hooks)"]
    LS[("localStorage / sessionStorage")]
  end
  Pages --> Features
  Features --> UI
  Features --> Shared
  Shared --> LS
  Shared -->|runmidApiClient / portalApiClient| RunmidAPI["runmid-api"]
  Shared -->|chatApiClient| ChatAgent["chat-agent"]
  Shared -->|authApiClient refresh| CaraCracha["cara-cracha"]
  Features -->|fetch direto| StravaAPI["Strava API v3"]
  RunmidAPI --> OAuth["Google / Strava / Garmin OAuth"]
  RunmidAPI --> Stripe["Stripe (checkout/portal)"]
```

Texto alternativo: as páginas de `src/app` usam os módulos de feature; estes usam os primitivos de UI e a camada compartilhada; a camada compartilhada guarda tokens no `localStorage` e fala com `runmid-api` (clientes `runmidApiClient` e `portalApiClient`), `chat-agent` (`chatApiClient`) e `cara-cracha` (só refresh). O módulo de treino chama a API do Strava direto. O `runmid-api` faz OAuth com Google/Strava/Garmin e a cobrança via Stripe.

### Data Flow

- **Estado de servidor**: React Query (`QueryProvider`) para status de integrações, tier, perfil, eventos, grupo etc.; `retry: false` em queries de auth/Strava.
- **Estado local**: `useState`/`useCallback` no chat (mensagens, conversas, sidebar), com atualização otimista da mensagem do usuário.
- **Persistência no navegador** (inventário completo em `code-structure.md`): tokens do corredor, token do portal, tema, alerta de integração dispensado, estado OAuth do Strava, marcadores de reautenticação.
- **Auth**: JWT no header `Authorization: Bearer` por interceptor; perfil decodificado do próprio JWT (`authApi.getProfile`).
- **Navegação**: chat é a tela inicial; menu lateral (drawer no celular, fixo em `lg`) leva a Chat, Plano de treino (`/group`) e Eventos (`/events`) e a Configurações. `/training` tem abas inferiores próprias (Dashboard, Semana, Histórico).
- **Tema**: classe `dark` no `<html>`, definida antes da hidratação por script inline a partir de `runmind-theme` ou da preferência do sistema; tokens via variáveis CSS (`globals.css`, `tailwind.config.ts`). Fontes: Manrope (sans), Inter (body), Poppins (display), Barlow (landing).

### Key Design Decisions

1. **Clientes HTTP por serviço** com interceptores próprios. Alternativas: um único gateway/BFF (rejeitado na prática; não há rotas `api/` no Next). Consequência: lógica de refresh duplicada e comportamentos diferentes por cliente (o chat não faz refresh).
2. **Tokens no `localStorage`** e entregues por query string no callback Google. Alternativa: cookies httpOnly via BFF. Consequência de segurança: tokens expostos a XSS e ao histórico do navegador — relevante porque há `dangerouslySetInnerHTML` no chat.
3. **PWA em vez de app nativo**. Alternativa: Capacitor/nativo (é o que a reescrita Flutter resolve). Consequência: headers `no-store` nas rotas autenticadas (`next.config.js`) para evitar PWA congelado em build antigo.
4. **Portal no mesmo app com token separado** (`runmind_portal_access_token`, sem refresh, 7 dias). Alternativa: app de portal separado. Consequência: o bundle do corredor carrega rotas do portal.
5. **Gate de produção por host** (`isProductionHost`): o domínio público só mostra a landing até o lançamento.

### Improvement Opportunities

- Corrigir/unificar o refresh (hoje 404 em produção, segundo o próprio código).
- Tirar tokens da URL e do `localStorage` (no Flutter: armazenamento seguro + deep links).
- Renderizar blocos do chat como componentes, sem HTML cru.
- Remover `apiClient` e `backofficeApiClient` sem uso.
- Adicionar error boundary global e testes.

## Interaction Diagrams

### Login OAuth → onboarding → chat

```mermaid
sequenceDiagram
  participant U as Corredor
  participant App as runmid-app
  participant API as runmid-api
  participant P as Provedor OAuth
  U->>App: toca "Entrar com Google/Strava/Garmin"
  App->>API: GET /api/v1/auth/google (ou monta URL Strava/Garmin)
  API-->>App: url de autorização
  App->>P: redireciona
  P-->>App: /auth/{provedor}/callback?code ou tokens
  App->>API: POST /api/v1/auth/strava | /api/v1/auth/garmin (troca de code)
  API-->>App: accessToken + refreshToken
  App->>App: tokenStorage.setTokens
  App->>API: GET /api/v1/training/profile
  alt sem perfil
    App->>U: /onboarding
    U->>App: responde perguntas
    App->>API: POST /api/v1/training/profile
    App->>U: aha moment / planilha, depois /chat
  else com perfil
    App->>U: /chat
  end
```

Texto alternativo: o corredor escolhe o provedor; o app pede a URL de autorização ao `runmid-api` (Google) ou monta a URL (Strava/Garmin); depois do consentimento o provedor volta para o callback, onde o app troca o código por tokens (ou, no Google, lê os tokens da query string), grava os tokens e consulta o perfil de treino. Sem perfil vai para o onboarding, que salva o perfil e termina no chat; com perfil vai direto ao chat.

### Enviar mensagem no chat

```mermaid
sequenceDiagram
  participant U as Corredor
  participant Chat as useChat
  participant CA as chat-agent
  U->>Chat: envia texto (+ imagens)
  Chat->>Chat: adiciona mensagem do usuário (otimista)
  Chat->>CA: POST /api/v1/chat/message (ou /message/attachments multipart)
  alt 200
    CA-->>Chat: response, conversationId, title
    Chat->>Chat: parse de blocos (paragraph, list, video)
    Chat-->>U: bolha do assistente
  else 429
    Chat-->>U: aviso de limite diário + botão "Fazer upgrade"
  else erro
    Chat-->>U: "Erro ao enviar mensagem. Tente novamente."
  end
```

Texto alternativo: a mensagem do usuário aparece na hora; o hook envia ao `chat-agent` (multipart quando há imagens); em sucesso interpreta os blocos e mostra a resposta; em 429 mostra o aviso de limite com botão de upgrade; em outro erro mostra mensagem de falha.

### Refresh de token em 401 (runmidApiClient)

```mermaid
flowchart TD
  A[Resposta 401] --> B{code == REAUTH_REQUIRED?}
  B -- sim --> C[Rejeita: chamador pede novo login OAuth]
  B -- não --> D{já tentou?}
  D -- sim --> E[Rejeita]
  D -- não --> F{tem refresh token?}
  F -- não --> G[Limpa tokens e vai para /login]
  F -- sim --> H[POST cara-cracha /api/auth/refresh]
  H -- ok --> I[Grava tokens e repete a requisição]
  H -- falha --> G
```

Texto alternativo: num 401, se o código for `REAUTH_REQUIRED` o erro volta para o chamador; caso contrário, sem refresh token o app limpa a sessão e vai para `/login`; com refresh token chama o `cara-cracha`, e em sucesso repete a requisição, em falha limpa a sessão e vai para `/login`.
