# Inventário de Componentes — runmid-app

Nomes de seção abaixo (`###`) são usados verbatim como nomes de componente em `reverse-engineering-timestamp.md` → `analyzed.components`.

## Portal Auth

- **PortalSidebar** (`features/portal-auth/components/PortalSidebar.tsx`) — Navegação lateral do portal admin; depende de `usePortalAuth`, `next/navigation`, `lucide-react`. Lista apenas "Códigos promocionais" e "Usuários" — não inclui link para `/portal/trainer`.
- **usePortalAuth** (hook) — login/logout, estado de autenticação/role/email/id decodificados do JWT do portal; depende de `portalAuthApi`.
- **portalAuthApi** (service) — login contra `portalApiClient`, decodificação e expiração de JWT local.

## Portal Coaching (núcleo da intent)

- **TrainerPortal** (`features/portal-coaching/components/TrainerPortal.tsx`) — Componente de página completo (shell com rail lateral + área principal); orquestra modo "Atletas"/"Perfis", seleção, busca, e todos os modais abaixo. Depende de `useCoachingAthletes`, `useCoachingProfiles`, `useAthleteDetail`.
- **RuleCard** — Apresentação de uma regra/orientação (quando se aplica, o que fazer, exceções, exemplo, status, ações editar/excluir/confirmar). Sem dependências de dados, puramente controlado por props.
- **RuleModal** — Modal de criação/edição de `Rule` (formulário).
- **ProfileFormModal** — Modal de criação/edição de `CoachingProfile`.
- **DeleteProfileModal** — Modal de exclusão de perfil com fluxo de reatribuição de atletas afetados.
- **ConfirmModal** — Modal de confirmação genérico (usado para exclusão de regra).
- **useCoachingProfiles** (hook) — Lista perfis + mutações de regra/perfil (criar, editar, excluir, confirmar regra; criar, editar, excluir perfil; reatribuir e excluir).
- **useCoachingAthletes** (hook) — Lista de atletas (resumo).
- **useAthleteDetail** (hook) — Detalhe de um atleta + mutações de override/perfil atribuído.
- **coachingApi** (service) — 11 métodos cobrindo perfis, regras, atletas, overrides (ver `api-documentation.md`).

## Portal Accounts (admin)

- **AccountsSection** — Tela de listagem/gestão de contas do portal.
- **PortalAccountFormModal** — Modal de criação/edição de conta.
- **DeletePortalAccountModal** — Modal de confirmação de exclusão.
- **PortalAccountsTable** — Tabela de apresentação.
- **usePortalAccountsAdmin** (hook) — CRUD completo via React Query.
- **portalAccountsApi** (service).

## Portal Promo Codes (admin)

- **PromoCodesSection** — Tela de listagem/gestão de códigos promocionais.
- **CreatePromoCodeModal** — Modal de criação.
- **PromoCodesTable** — Tabela de apresentação.
- **usePromoCodesAdmin** (hook).
- **promoCodeAdminApi** (service).

## Auth (consumidor)

- **AuthLayout**, **LoginDivider**, **PlatformButton**, **SocialLoginButton** — Componentes de UI de autenticação social.
- **useAuth** (hook) — perfil, username, estado de autenticação do consumidor.
- **authApi** (service).

## Chat

- **Chat** (componente raiz), **ChatHeader**, **ChatInput**, **AttachmentButton**, **ImagePreview**, **MessageBubble**, **MessageList**, **MessageSkeleton**, **TypingIndicator**, **WelcomeScreen**.
- **Sidebar** (subdiretório): **Sidebar**, **SidebarHeader**, **SidebarContent**, **ConversationItem**, **ProjectItem**, **ProjectSection**, **FolderItem**, **IconPicker**, **CreateProjectModal**.
- Hooks: **useChat**, **useChatInput**, **useChatScroll**, **useConversations**, **useProjects**, **useImageAttachments**, **useSidebar**, **useTypingEffect**.
- Services: **chatApi**, **projectsApi**.
- Utils: **imageValidation**.

## Onboarding

- **OnboardingFlow**, **WelcomeStep**, **QuestionStep**, **ProgressBar**, **OnboardingNavigation**, **PlanilhaScreen**, **OptionButton**, **ScaleInput**, **YesNoInput**, **ChipSelect**, **TextareaInput**, **SuccessScreen**.
- Hooks: **useOnboarding**, **useSpreadsheetDownload**.
- Service: **onboardingApi**. i18n: **translations**.

## Strava

- Services: **stravaApi** (OAuth/token/disconnect), **stravaActivitiesApi** (chamadas diretas à Strava pública).
- Hooks: **useStrava**, **useStravaActivities** (+ `useStravaStats`, `useActivityDetail`, `useActivityLaps`, `useActivityZones`).
- Util: **oauth**.

## Google Health

- **useGoogleHealth** (hook), **googleHealthApi** (service).

## WhatsApp CTA

- **WhatsAppCTA**, **WhatsAppCTAButton**, **WhatsAppQR**.
- **useWhatsAppInitToken** (hook), **whatsappCtaApi** (service). i18n: **translations**.

## WhatsApp Device

- **WhatsAppDeviceSection**, **WhatsAppDeviceCard**, **UnlinkConfirmModal**.
- **useWhatsAppDevice** (hook), **whatsappDeviceApi** (service). i18n: **translations**.

## Training

- **TrainingLayout**, **TrainingHeader**, **TrainingTabs** (`BottomTabs.tsx`), **FAB**.
- Dashboard: **DashboardScreen**, **MetricCard**, **LastActivityCard**, **StravaConnectCTA**.
- History: **HistoryScreen**, **ActivityDetailScreen**, **ActivityListItem**, **ActivityFilters**, **SplitsTable**, **HRZonesChart**.
- Week: **WeekScreen**, **WeekSelector**, **DayCard**, **WeekSummary**.
- Workout: **WorkoutScreen**, **WorkoutParts**, **WorkoutSummary**.
- Placeholders: **DashboardPlaceholder**, **WeekPlaceholder**, **HistoryPlaceholder**.
- Hooks: **useDraggable**, **useFABPosition**, **useInfiniteActivities**, **useWeekNavigation**.
- Utils: **formatters**.

## Account

- **DeleteAccountSection**, **DeleteAccountModal**.
- **useDeleteAccount** (hook), **accountApi** (service).

## Subscription

- **useSubscription**, **useUserTier** (hooks), **subscriptionApi** (service).

## Promo Code (consumidor)

- **PromoCodeInput** (componente), **usePromoCode** (hook), **promoCodeApi** (service).

## RunPoints

- **ConsumptionSection**, **CircularGauge**, **LowRunPointsCard**, **WeeklyBarChart**.
- **useRunPointsStatus** (hook), **runPointsApi** (service).

## Settings

- **IntegrationsSection**, **IntegrationCard**, **PlansSection**, **InstallAppSection** (componentes de composição; sem hooks/services próprios, consomem outras features).

## Shared / Cross-cutting

- **apiClient, tokenStorage, portalApiClient, portalTokenStorage, authApiClient, runmidApiClient, chatApiClient, backofficeApiClient** (`shared/lib/apiClient.ts`).
- **QueryProvider**, **ThemeProvider** (`shared/providers/`).
- **useTheme**, **useUserProfile** (`shared/hooks/`).
- **featureFlags** (`shared/config/`).
- **InstallPWAButton**, **RegisterSW** (`components/`).
- **UI primitivos**: **Button**, **Avatar**, **Card**, **ScrollArea**, **Shimmer**, **Textarea**, **ThemeToggle** (`components/ui/`, baseados em Radix + CVA).
- **cn()** (`lib/utils.ts`).

## Dependências Entre Componentes (seleção relevante à intent)

- `TrainerPortal` → `useCoachingProfiles`, `useCoachingAthletes`, `useAthleteDetail`, `RuleCard`, `RuleModal`, `ProfileFormModal`, `ConfirmModal`, `DeleteProfileModal`.
- `useCoaching.ts` (3 hooks) → `coachingApi` → `portalApiClient` → `runmid-api`.
- `PortalAdminLayout`/`PortalTrainerPage` → `usePortalAuth`, `PortalSidebar` (só no admin layout).
- `training` → `strava` (consome `stravaActivitiesApi` para atividades).
- `shared/hooks/useUserProfile` → `auth`, `strava`, `subscription` (agrega três features).
