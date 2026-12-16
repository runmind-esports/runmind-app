# Roadmap: RunMind

## Milestones

- ✅ **v1.0 Landing Page** - Phases 1-4 (shipped 2026-04-22)
- 🚧 **v1.1 Onboarding** - Phases 5-7 (in progress)
- 📋 **v2.0 Training Dashboard** - Phases 8-14 (planned)

## Phases

<details>
<summary>v1.0 Landing Page (Phases 1-4) - SHIPPED 2026-04-22</summary>

- [x] **Phase 1: Foundation** - Translation system, route group, and layout shell that all sections depend on
- [x] **Phase 2: Core Landing Page** - Hero, features, footer, and CTA delivering the minimum viable conversion path
- [x] **Phase 3: Extended Content** - User journey timeline, social proof, onboarding differentiator, and scroll animations
- [x] **Phase 4: Dynamic Data** - API-driven Big Numbers with animated counters and graceful fallback

### Phase 1: Foundation
**Goal**: Visitors can load the landing page at `/` and see a bilingual shell without affecting existing app routes
**Depends on**: Nothing (first phase)
**Requirements**: INFRA-01, INFRA-02
**Success Criteria** (what must be TRUE):
  1. Visiting `/` renders the marketing layout without loading app providers (QueryProvider, auth state)
  2. A LanguageProvider context serves PT-BR translations by default and English when toggled
  3. Existing routes (`/login`, `/signup`, `/chat`, `/settings`, `/auth/strava/callback`) continue working unchanged
**Plans**: 2 plans
Plans:
- [x] 01-01-PLAN.md -- Landing feature module: i18n translations, LanguageProvider, SectionWrapper
- [x] 01-02-PLAN.md -- Marketing route group: layout, page orchestrator, delete old page.tsx
**UI hint**: yes

### Phase 2: Core Landing Page
**Goal**: Visitors see a complete conversion path from headline to signup CTA with feature highlights and footer
**Depends on**: Phase 1
**Requirements**: HERO-01, HERO-02, FEAT-01, FEAT-02, FEAT-03, CONV-01, SOCL-02
**Success Criteria** (what must be TRUE):
  1. Visitor sees an outcome-driven headline, subheadline, and a CTA button that navigates to `/signup`
  2. Visitor sees a stylized app mockup placeholder with Strava social login visible in the hero
  3. Visitor sees 3 feature cards (Chat IA 24/7, Planilhas Dinamicas, Sincronizacao Inteligente) with icons, plus Strava/Garmin badges
  4. Visitor sees 4 runner profile cards with real Brazilian market statistics
  5. Visitor sees a prominent bottom-of-page CTA and a footer with navigation links, logo, and tagline
**Plans**: 2 plans
Plans:
- [x] 02-01-PLAN.md -- Translation dictionary updates, type system fix, and 5 UI primitives
- [x] 02-02-PLAN.md -- 5 section components and page orchestrator wiring
**UI hint**: yes

### Phase 3: Extended Content
**Goal**: Visitors understand the full user journey, see social proof addressing market pain, and experience polished scroll-driven reveals
**Depends on**: Phase 2
**Requirements**: JRNY-01, JRNY-02, JRNY-03, SOCL-01, ONBR-01, HERO-03
**Success Criteria** (what must be TRUE):
  1. Visitor sees a 5-step visual timeline from Strava login to profile evolution, with Brazilian amateur runner metrics
  2. Journey steps and sections reveal progressively as user scrolls into view
  3. Visitor sees the "Gap da Solidao" section with statistics on solo runners and the RunMind democratization message
  4. Journey section clearly communicates that onboarding captures data Strava does not provide (objectives, fitness level, limitations)
  5. Hero elements animate in on page load (fade/slide-in)
**Plans**: 2 plans
Plans:
- [x] 03-01-PLAN.md -- Animation infrastructure (useInView, ScrollReveal, CSS), UI primitives (TimelineStep, StatCard), and translation dictionary
- [x] 03-02-PLAN.md -- FlowSection, GapSection, HeroSection animations, barrel exports, and page orchestrator wiring
**UI hint**: yes

### Phase 4: Dynamic Data
**Goal**: Visitors see real performance metrics from the API that build credibility with animated counter effects
**Depends on**: Phase 2
**Requirements**: PERF-01, PERF-02
**Success Criteria** (what must be TRUE):
  1. Visitor sees Big Numbers (Volume Total, Pace Medio, Engajamento) populated from the runmidApiClient API
  2. Numbers animate with a counter effect when the section scrolls into view
  3. If the API is unavailable, hardcoded fallback values display without layout shift or loading spinners
**Plans**: 1 plan
Plans:
- [x] 04-01-PLAN.md -- Service function, useCountUp hook, AnimatedCounter, NumbersSection, translations, and page wiring

**UI hint**: yes

</details>

### v1.1 Onboarding (In Progress)

**Milestone Goal:** Do cadastro a planilha personalizada em menos de 5 minutos -- onboarding que converte visitante em corredor ativo.

- [ ] **Phase 5: Runner Profile API** - Backend endpoints (Go) to persist runner profile and generate training spreadsheet
- [ ] **Phase 6: Onboarding Flow** - Multi-step onboarding UI from welcome screen through 11-question runner profile form
- [ ] **Phase 7: Planilha & Completion** - "Momento aha" screen with personalized spreadsheet download and redirect to chat

## Phase Details

### Phase 5: Runner Profile API
**Goal**: Backend can receive, persist, and use a runner's profile to generate a personalized training spreadsheet
**Depends on**: Phase 4 (existing auth and API infrastructure)
**Requirements**: API-01, API-02
**Success Criteria** (what must be TRUE):
  1. A POST request with runner profile data (fitness level, weekly km, goals, pace, preferred days, injuries) persists the profile and returns success
  2. A GET request for a runner who has a saved profile returns a downloadable spreadsheet file
  3. A GET request for a runner without a saved profile returns an appropriate error response
  4. Profile data validates required fields and rejects malformed requests
**Plans**: 2 plans
Plans:
- [x] 05-01-PLAN.md -- Extend RunnerProfile with 4 new onboarding fields across domain, DTO, handler, repo, and DB schema
- [x] 05-02-PLAN.md -- XLSX spreadsheet generation endpoint with excelize + frontend onboarding service layer

### Phase 6: Onboarding Flow
**Goal**: New users complete a guided onboarding that captures their runner profile in a smooth, mobile-friendly multi-step experience
**Depends on**: Phase 5 (API must accept profile data)
**Requirements**: ONB-01, ONB-02, ONB-03, ONB-04, ONB-05, ONB-06, ONB-07, ONB-08, ONB-09, ONB-10, ONB-11
**Success Criteria** (what must be TRUE):
  1. After signup, user sees a welcome screen with their name pre-filled from Google/Strava and can confirm or edit it
  2. User progresses through the 11-question form with clear progress indication and can go back to previous questions
  3. Each question presents the correct input type (single select, scale, yes/no) matching the requirement specs
  4. Upon completing the last question, the profile is submitted to the backend API and the user advances to the planilha screen
  5. The entire flow is responsive and usable on mobile screens
**Plans**: 3 plans
Plans:
- [x] 06-01-PLAN.md -- useOnboarding hook, translations module, and input primitives (OptionButton, ScaleInput, YesNoInput)
- [ ] 06-02-PLAN.md -- OnboardingFlow orchestrator, WelcomeStep, QuestionStep, ProgressBar, OnboardingNavigation, page route, and animations
- [ ] 06-03-PLAN.md -- Signup redirect chain wiring to /onboarding
**UI hint**: yes

### Phase 7: Planilha & Completion
**Goal**: Users experience the "momento aha" -- seeing their personalized training plan ready for download -- and transition into the chat coach
**Depends on**: Phase 5 (spreadsheet generation API), Phase 6 (profile submission)
**Requirements**: ONB-12, ONB-13
**Success Criteria** (what must be TRUE):
  1. After profile submission, user sees a success screen with a personalized message and a visible download button for their training spreadsheet
  2. Clicking download fetches the spreadsheet from the backend API and saves it to the user's device
  3. After download (or explicit skip/continue action), user is redirected to the chat screen
**Plans**: 1 plan
Plans:
- [x] 07-01-PLAN.md -- Planilha success screen with spreadsheet download and chat redirect
**UI hint**: yes

### v2.0 Training Dashboard (Planned)

**Milestone Goal:** Acompanhamento de treinos via Strava — dashboard com métricas, calendário semanal, histórico de atividades e detalhe de treino. Dados puxados automaticamente do Strava. Chat acessível pelo menu.

- [ ] **Phase 8: FAB Button & Training Shell** - Botão floating draggable no chat + modo treino com bottom tabs (Dashboard, Semana, Histórico)
- [ ] **Phase 9: Strava Activities Service** - Camada de serviço e hooks para consumir atividades do Strava via runmid-api
- [ ] **Phase 10: Dashboard de Métricas** - Métricas do mês (km total, corridas, pace médio), evolução, última atividade
- [ ] **Phase 11: Calendário Semanal** - Cards por dia com atividades do Strava, navegação entre semanas
- [ ] **Phase 12: Histórico de Atividades** - Lista paginada com filtros e tela de detalhe completo
- [ ] **Phase 13: Treino do Dia & Execução** - Detalhes da atividade com splits, zonas FC, elevação, e feedback para IA

## Phase Details (v2.0)

### Phase 8: FAB Button & Training Shell
**Goal**: Chat permanece a tela principal com um FAB draggable semi-transparente que leva ao modo treino com bottom tabs
**Depends on**: Phase 7 (onboarding completo)
**Requirements**: NAV-01, NAV-02, NAV-03
**Success Criteria**:
  1. Chat continua como home após login (`/chat`)
  2. FAB (floating action button) visível no chat: semi-transparente, ícone de treino, draggable (usuário arrasta pra qualquer posição)
  3. FAB persiste posição entre sessões (localStorage)
  4. Ao clicar no FAB, navega para `/training` (modo treino)
  5. Modo treino tem layout próprio com bottom tabs: Dashboard, Semana, Histórico
  6. Botão de voltar ao chat visível no modo treino
**UI hint**: yes
**Plans**: 2 plans
Plans:
- [ ] 08-01-PLAN.md -- Draggable FAB component with localStorage position persistence, wired into Chat
- [ ] 08-02-PLAN.md -- Training shell layout with bottom tabs, routes, header with back-to-chat

### Phase 9: Strava Activities Service
**Goal**: Frontend tem camada de serviço para buscar e cachear atividades do Strava
**Depends on**: Phase 8 (navegação)
**Requirements**: SVC-01, SVC-02, SVC-03
**Success Criteria**:
  1. Hook `useStravaActivities` busca atividades recentes via `runmidApiClient`
  2. Hook `useStravaStats` busca estatísticas agregadas (km total, corridas, pace médio)
  3. Hook `useStravaActivityDetail` busca detalhes de uma atividade (splits, zonas FC)
  4. Dados cacheados com React Query (stale time 5min)
  5. Estados de loading, erro e "Strava não conectado" tratados
**UI hint**: no
**Plans**: 1 plan
Plans:
- [ ] 09-01-PLAN.md -- Strava activities service layer: types, API methods, React Query hooks, barrel exports

### Phase 10: Dashboard de Métricas
**Goal**: Usuário vê dashboard com métricas reais do Strava e acesso ao chat
**Depends on**: Phase 9 (serviço de atividades)
**Requirements**: DASH-01, DASH-02, DASH-03
**Success Criteria**:
  1. Cards de métricas: km total do mês, número de corridas, pace médio — dados do Strava
  2. Comparação com mês anterior (ex: "+12km vs julho")
  3. Card da última atividade com resumo (distância, pace, data)
  4. Botão "Falar com coach" leva ao chat
  5. Se Strava não conectado, CTA para conectar
**UI hint**: yes
**Plans**: 1 plan
Plans:
- [ ] 10-01-PLAN.md -- Dashboard components (MetricCard, LastActivityCard, StravaConnectCTA, DashboardScreen), formatters, route wiring

### Phase 11: Calendário Semanal
**Goal**: Usuário vê atividades do Strava da semana em cards por dia
**Depends on**: Phase 9 (serviço de atividades)
**Requirements**: WEEK-01, WEEK-02, WEEK-03
**Success Criteria**:
  1. 7 cards (seg-dom) com atividades do Strava (tipo, distância, pace, duração)
  2. Dias com atividade = card verde, dias sem = card cinza, hoje = destaque
  3. Ícone por tipo de atividade (Corrida, Caminhada, Ciclismo)
  4. Seletor de semana para navegar semanas anteriores
  5. Resumo da semana no topo (km total, corridas, tempo total)
**UI hint**: yes
**Plans**: 1 plan
Plans:
- [ ] 11-01-PLAN.md -- Week navigation hook, WeekSelector, DayCard, WeekSummary, WeekScreen, route wiring

### Phase 12: Histórico de Atividades
**Goal**: Usuário vê lista completa de atividades com filtros e tela de detalhe
**Depends on**: Phase 9 (serviço de atividades)
**Requirements**: HIST-01, HIST-02, HIST-03
**Success Criteria**:
  1. Lista paginada de atividades com scroll infinito
  2. Cada item mostra: data, tipo, distância, pace, duração, FC média
  3. Filtros por tipo (corrida, caminhada, ciclismo) e período
  4. Ao tocar em uma atividade, abre tela de detalhe com splits, zonas FC, elevação, cadência
  5. Botão "Analisar com IA" no detalhe abre chat com contexto da atividade
**UI hint**: yes
**Plans**: 1 plan
Plans:
- [ ] 12-01-PLAN.md -- Infinite scroll list, filters, activity detail with splits/zones, route wiring

### Phase 13: Treino do Dia & Execução
**Goal**: Usuário vê detalhes do treino do dia com etapas e pode registrar conclusão com métricas
**Depends on**: Phase 11 (calendário semanal), Phase 12 (histórico)
**Requirements**: EXEC-01, EXEC-02, EXEC-03
**Success Criteria**:
  1. Tela mostra partes do treino (Parte 1, 2, 3...) com descrição de cada etapa
  2. Usuário marca treino como concluído e vê resumo (distância, tempo, pace)
  3. Se Strava conectado, puxa dados reais da atividade (mapa, FC, splits)
  4. Botão "Atualizar a IA" envia feedback do treino para o coach
**UI hint**: yes
**Plans**: 1 plan
Plans:
- [ ] 13-01-PLAN.md -- Workout types, WorkoutParts, WorkoutSummary, WorkoutScreen, route wiring

### Phase 14: Projetos — Backend (chat-agent)
**Goal**: Chat-agent suporta projetos para agrupar conversas com ícone customizável
**Depends on**: Nenhuma (aditivo, sem breaking changes)
**Requirements**: PROJ-01, PROJ-02
**Success Criteria**:
  1. Tabela `projects` criada (id, user_id, name, icon, created_at, updated_at)
  2. Coluna `project_id` (nullable FK) adicionada em `conversations`
  3. `POST /api/v1/chat/projects` cria projeto com nome e ícone
  4. `GET /api/v1/chat/projects` lista projetos do usuário
  5. `PUT /api/v1/chat/projects/:id` renomeia / troca ícone
  6. `DELETE /api/v1/chat/projects/:id` deleta projeto (conversas voltam pra project_id null)
  7. `PATCH /api/v1/chat/conversations/:id/move` move conversa pra projeto
  8. `GET /api/v1/chat/conversations/list` aceita query param opcional `project_id` pra filtrar
**UI hint**: no
**Repo**: siiix-platform/chat-agent

### Phase 15: Projetos — Frontend (runmid-app)
**Goal**: Usuário pode criar, gerenciar projetos e organizar conversas no sidebar
**Depends on**: Phase 14 (backend de projetos)
**Requirements**: PROJ-03, PROJ-04, PROJ-05
**Success Criteria**:
  1. Seção "Projetos" no sidebar com botão "Novo projeto"
  2. Ao criar projeto, usuário define nome e escolhe ícone de uma galeria de Material Design icons
  3. Projetos listados no sidebar com ícone customizado e nome (máx 3 visíveis + "Ver mais")
  4. Ao clicar num projeto, abre lista de conversas daquele projeto
  5. Usuário pode mover conversas existentes para um projeto (arrastar ou menu de contexto)
  6. Conversas sem projeto aparecem na lista geral "Conversas" abaixo dos projetos
  7. Usuário pode renomear, trocar ícone e deletar projeto (conversas voltam pra lista geral)
**UI hint**: yes
**Plans**: 2 plans
Plans:
- [ ] 15-01-PLAN.md -- Service layer + hooks: projectsApi, useProjects hook, types, barrel exports
- [ ] 15-02-PLAN.md -- UI components: IconPicker, CreateProjectModal, ProjectSection, ConversationItem context menu, sidebar wiring

### Phase 17: Subscription Checkout UI

**Goal:** Conectar frontend ao modulo de subscription do runmid-api. Service/hook para API (plans, checkout, portal, tier). PlansSection com checkout Stripe. useUserProfile com tier real. Callback de sucesso/cancelamento.
**Requirements**: TBD
**Depends on:** Phase 16
**Plans:** 3/3 plans complete

Plans:
- [x] 17-01-PLAN.md -- Subscription feature module: types, API service, React Query hooks, barrel exports
- [x] 17-02-PLAN.md -- PlansSection refactor with checkout/portal, success/cancel callbacks, Elite->Premium rename
- [x] 17-03-PLAN.md -- useUserProfile real tier, sidebar badge, chat 429 upgrade button

## Progress

**Execution Order:**
Phases execute in numeric order: 5 -> 6 -> 7 -> 8 -> 9 -> 10 -> 11 -> 12 -> 13 -> 14 -> 15

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. Foundation | v1.0 | 2/2 | Complete | 2026-04-22 |
| 2. Core Landing Page | v1.0 | 2/2 | Complete | 2026-04-22 |
| 3. Extended Content | v1.0 | 2/2 | Complete | 2026-04-22 |
| 4. Dynamic Data | v1.0 | 1/1 | Complete | 2026-04-22 |
| 5. Runner Profile API | v1.1 | 2/2 | Complete | - |
| 6. Onboarding Flow | v1.1 | 1/3 | In progress | - |
| 7. Planilha & Completion | v1.1 | 1/1 | Complete | - |
| 8. FAB Button & Training Shell | v2.0 | 0/2 | Planned | - |
| 9. Strava Activities Service | v2.0 | 0/1 | Planned | - |
| 10. Dashboard de Metricas | v2.0 | 0/1 | Planned | - |
| 11. Calendario Semanal | v2.0 | 0/1 | Planned | - |
| 12. Historico de Atividades | v2.0 | 0/1 | Planned | - |
| 13. Treino do Dia & Execucao | v2.0 | 0/1 | Planned | - |
| 14. Projetos Backend | v2.0 | 0/0 | Planned | - |
| 15. Projetos Frontend | v2.0 | 0/2 | Planned | - |
| 17. Subscription Checkout UI | - | 3/3 | Complete    | 2026-04-28 |
| 18. Tela de Consumo de Mana | - | 2/2 | Complete    | 2026-04-28 |
| 19. WhatsApp Conversion CTA | - | 2/2 | Complete   | 2026-05-22 |
| 20. Pro Plans Restructure & Settings Update | - | 0/0 | Planned | - |
| 21. WhatsApp Device Settings & Re-link OTP Flow | - | 3/3 | Complete   | 2026-12-14 |

### Phase 18: Tela de Consumo de Mana

**Goal:** Adicionar tab "Consumo" nas configurações com gauge circular de RunPoints, gráfico de barras 7 dias, e card motivacional com upgrade CTA quando RunPoints estiver baixo. Dados via GET /api/v1/mana/status do chat-agent.
**Requirements**: TBD
**Depends on:** Phase 17
**Plans:** 2/2 plans complete

Plans:
- [x] 18-01-PLAN.md -- Mana feature module: types, API service (chatApiClient), useManaStatus hook, barrel exports
- [x] 18-02-PLAN.md -- CircularGauge, WeeklyBarChart, LowManaCard, ConsumptionSection components, settings page 3rd tab wiring

### Phase 20: Pro Plans Restructure & Settings Update

**Goal:** PlansSection e Settings mostram apenas Free + Pro (3 frequências). Backend ja retorna 5 planos (Free implicit, pro_monthly, pro_semestral, pro_yearly, premium_*), frontend filtra: esconde tudo `tier=premium`, agrupa as 3 frequencias do Pro num card unico com seletor visual. Settings reflete plano ativo sem oferecer upgrade pra Premium.

**Depends on:** Phase 17 (Subscription Checkout UI ja shipped — refactor por cima do PlansSection.tsx existente)

**Requirements**: TBD (sem requirement IDs formais — visual change scoped to PlansSection + settings subscription tab)

**Success Criteria** (what must be TRUE):
  1. `/plans` mostra exatamente 2 cards: Free e Pro (Premium escondido mesmo que backend retorne)
  2. Card Pro renderiza um seletor visual (segmented control / tabs) com 3 opcoes: "Mensal", "Semestral", "Anual"
  3. Cada frequencia exibe preco total + preco efetivo mensal:
     - Mensal: R$ 39,90/mes (sem comparacao)
     - Semestral: R$ 179,40 cobrados a cada 6 meses (R$ 29,90/mes — destacar economia vs Mensal)
     - Anual: R$ 238,80 cobrados anualmente (R$ 19,90/mes — destacar economia vs Mensal)
  4. CTA do Pro abre Stripe Checkout com o `planId` correto (`pro_monthly` / `pro_semestral` / `pro_yearly`) baseado na frequencia selecionada
  5. Settings page (tab subscription) NAO mostra Premium como opcao de upgrade. Se usuario ja esta em Premium, sua row de "plano ativo" continua identificando corretamente (no marketing/upgrade nao oferece).
  6. Build (`npm run build`) e type-check (`tsc --noEmit`) passam limpos
  7. Sem regressao em outros consumidores de `subscriptionApi.getPlans()` (chat upgrade CTA, sidebar badge — todos continuam funcionando)

**IN scope:** Refactor de `src/features/settings/components/PlansSection.tsx`, atualizacao de `src/features/subscription/types/subscription.types.ts` (adicionar `'semestral'` ao Interval union), copy/format helpers (calcular preco efetivo mensal a partir de amount + interval + intervalCount), settings tab que renderiza assinatura ativa.

**OUT of scope:** Mudancas no backend (`runmid-api` ja shipped no PR #2 do mesmo dia), mudancas em landing page de pricing (`/`), Stripe Customer Portal customization, i18n EN (so PT-BR por enquanto), migracao de usuarios Premium existentes.

**UI hint**: yes

### Phase 19: WhatsApp Conversion CTA

**Goal:** Componente `<WhatsAppCTA />` em `src/features/whatsapp-cta/` que chama `POST /api/v1/whatsapp/init-token` no runmid-api, recebe `{token, walink, expiresAt}`, e renderiza um CTA "Conversar no WhatsApp" — botão direto no mobile (abre app WhatsApp via `wa.me`) e botão + QR code (`qrcode.react`) no desktop. CTA aparece em ≥ 2 páginas: pós-checkout Stripe (Pro/Premium) e PlanilhaScreen (fim do onboarding — momento Free do funil de conversão; ver divergence_from_context no 19-02-PLAN). **Sem Capacitor, sem scheme `runmind://`, sem tela `/link?t=...`** — o `walink` é URL HTTPS comum que o OS entrega ao WhatsApp via handler nativo.

**Depends on:** Phase 18 + endpoint `POST /api/v1/whatsapp/init-token` (runmid-api Phase 5, ainda pendente — Plan 02 documenta a dep cross-repo)
**Requirements**: TBD (sem requirement IDs formais ainda — a definir na próxima evolução do REQUIREMENTS.md)

**Success Criteria** (what must be TRUE):
  1. Existe `src/features/whatsapp-cta/` com types, service `whatsappCtaApi`, hook `useWhatsAppInitToken` (TanStack Query 23h, retry: false), i18n pt/en, e 3 componentes (`WhatsAppCTAButton`, `WhatsAppQR`, `WhatsAppCTA`)
  2. `qrcode.react` instalado como dependency em package.json
  3. `<WhatsAppCTA />` aparece dentro do success modal de `/settings?subscription=success`
  4. `<WhatsAppCTA />` aparece em `PlanilhaScreen` (final do onboarding) entre o botão de download e o link "Ir para o chat"
  5. Mobile (< 768px) mostra apenas o botão CTA; desktop (>= 768px) mostra botão + QR — controlado por classes Tailwind responsive (sem UA detection, per D-F9)
  6. Loading state e error states (rate-limited / unavailable / generic) renderizam mensagens i18n distintas; hook não auto-retry em 429/503 (per D-F13)
  7. Anchor do botão usa `target="_blank" rel="noopener noreferrer"` (segurança + sem leak de referrer pro wa.me)
  8. `npm run build` e `npm run lint` passam limpos

**IN scope:** Componente CTA + hook `useWhatsAppInitToken` (TanStack Query 23h cache), renderização adaptativa via CSS media query (sem UA detection), integração em pós-checkout Stripe + PlanilhaScreen, i18n pt/en, lib `qrcode.react`, error states (429 rate limit, 503 service down, 401 expired — 401 já tratado pelo interceptor existente), prop `onCtaClick` exposta pra futuro tracking (sem implementar agora — projeto não tem tracker).

**OUT of scope:** Capacitor/build nativo, tela `/link?t=...`, settings de unlink, webhook Meta (chat-agent Phase 15), endpoints HTTP (runmid-api Phase 5), magic-link validation, criação de novo "step de seleção Free" no onboarding (escolha: usar a PlanilhaScreen existente — documentado no Plan 02 como divergência consciente de D-F4).

**Plans:** 2/2 plans complete
Plans:
- [x] 19-01-PLAN.md -- Feature module scaffold: types, whatsappCtaApi service, useWhatsAppInitToken hook (23h cache), i18n pt/en, qrcode.react dep, 3 componentes (CTAButton, QR, composite CTA), barrel export (completed 2026-05-22)
- [x] 19-02-PLAN.md -- Integrar `<WhatsAppCTA />` em `/settings?subscription=success` (success modal, showQR=false) e em `PlanilhaScreen` (final do onboarding, theme contrast Opção B); smoke test runbook entregue (19-02-SMOKE-TEST.md) — checkpoint humano awaiting operator approval (completed 2026-05-22)
**UI hint**: yes

### Phase 21: WhatsApp Device Settings & Re-link OTP Flow

**Title note:** The original phase title is a one-paragraph scope description: "in runmid-app, add a Settings section showing the user's linked WhatsApp device (phone, linked date), an 'Unlink device' action gated by a password re-auth modal, and a 'Link a new number' flow (enter phone -> send OTP -> enter 6-digit code -> verify) that creates the new binding without repeating the wa.me QR/init-token flow. Also update onboarding (if the user arrives via WhatsApp without a linked device yet) to surface the same link status. All calls go through runmid-api's new user-JWT-protected proxy endpoints (GET/POST/DELETE /api/v1/whatsapp/device*), not directly to chat-agent. UI text in pt-BR, English as secondary locale per existing i18n pattern." The onboarding-update clause is deliberately descoped this phase — see OUT of scope below.

**Goal:** Usuário gerencia seu dispositivo WhatsApp vinculado direto nas Configurações: vê telefone + data de vínculo, desvincula com confirmação de senha, e vincula um novo número via fluxo telefone → OTP → código, sem repetir o fluxo QR/wa.me do onboarding (Phase 19).
**Requirements**: WA-DEVICE-01, WA-DEVICE-02, WA-DEVICE-03, WA-DEVICE-04, WA-DEVICE-05, WA-DEVICE-06, WA-DEVICE-07, WA-DEVICE-08, WA-DEVICE-09
**Depends on:** Phase 20 + runmid-api Phase 6 proxy endpoints (`06-whatsapp-device-binding-proxy-expose-user-jwt-protected-endp`, CONTEXT.md only as of planning time 2026-12-14 — this phase's frontend code ships independently of that deploy, same pattern as Phase 19)
**Plans:** 3/3 plans complete

**Success Criteria** (what must be TRUE):
  1. User with a linked device sees phone + linked date in Settings (WA-DEVICE-01)
  2. User without a linked device sees a phone input + "Enviar código" CTA in Settings (WA-DEVICE-02)
  3. User can enter phone → receive OTP → enter 6-digit code → verify, completing a new link (WA-DEVICE-03)
  4. Attempting to re-link while already linked shows an inline "already linked" guidance message, not a silent failure (WA-DEVICE-04)
  5. Unlink only fires after a password-confirmation modal; wrong password shows an inline error and does not unlink (WA-DEVICE-05)
  6. After a successful unlink or verify, the card reflects the new state immediately — cache invalidation, no stale UI (WA-DEVICE-06)
  7. All WhatsApp device API calls go through `runmidApiClient` (not `chatApiClient`) to runmid-api's proxy endpoints (WA-DEVICE-07)
  8. UI text defaults to pt-BR with English available via the feature's `i18n/translations.ts` (WA-DEVICE-08)
  9. `npm run build` and `npm run lint` pass clean (WA-DEVICE-09)

**IN scope:** New feature module `src/features/whatsapp-device/` (types, service via `runmidApiClient`, hook, i18n, 3-state card, password-confirm modal), mounted in Settings' "Integrações" tab alongside `IntegrationsSection` (D-21-5).

**OUT of scope (deliberate divergence from this phase's title, documented in 21-CONTEXT.md D-21-6):** No onboarding-flow changes. The title mentions updating onboarding to surface link status, but D-21-6 scopes that out — Phase 19's existing `WhatsAppCTA` slot in `PlanilhaScreen` remains the only onboarding touchpoint; a dedicated onboarding gate/step is deferred to a future phase (see 21-CONTEXT.md `<deferred>`). Also out of scope: any edit to `src/features/whatsapp-cta/` (frozen, D-21-4).

Plans:
- [x] 21-01-PLAN.md -- Data layer: types, whatsappDeviceApi service (runmidApiClient), useWhatsAppDevice hook, i18n translations
- [x] 21-02-PLAN.md -- UI layer: UnlinkConfirmModal (password re-auth) + 3-state WhatsAppDeviceCard/WhatsAppDeviceSection (mirrors IntegrationCard visual style)
- [x] 21-03-PLAN.md -- Barrel export + mount WhatsAppDeviceSection in Settings' Integrações tab + npm run build/lint gate
**UI hint**: yes

### Phase 22: Email OTP replaces OAuth re-login for WhatsApp device unlink

**Goal:** Replace the full Google/Strava OAuth re-login step (triggered on `401 REAUTH_REQUIRED`) in the WhatsApp device unlink/switch flow with an email OTP sent via ZeptoMail. Verifying the code unlinks the device directly (combined verify+unlink on the backend) instead of redirecting the user through a full OAuth login.
**Requirements**: TBD (no requirement IDs assigned to this phase -- phase_req_ids is null in REQUIREMENTS.md)
**Depends on:** Phase 21
**Plans:** 1/1 plans complete

Plans:
- [x] 22-01-PLAN.md -- Widen types/service/i18n contracts, extend useWhatsAppDevice hook with send-code/verify-code mutations, redesign UnlinkConfirmModal's reauth step into a 6-state (A-F) email-OTP flow with OAuth no-email fallback preserved
