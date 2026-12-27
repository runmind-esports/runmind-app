# Inventário de Componentes — runmid-app

Cada título abaixo é um componente (os nomes são usados literalmente no bloco Scope of Analysis). "Escopo Flutter" indica se o módulo é referência para a reescrita. Endpoints de cada módulo: ver `api-documentation.md`.

## Base e infraestrutura

### app-routes
`src/app/` — rotas, layouts com guarda de auth (`events`, `group`, `training`, `portal`), callbacks OAuth (`auth/{google,strava,garmin}/callback`), páginas legais, `layout.tsx` (providers, `lang="pt-BR"`, script de tema, `RegisterSW`). Depende de todos os módulos. Escopo Flutter: sim (navegação e callbacks).

### shared
`src/shared/` — `apiClient.ts` (5 clientes axios + `tokenStorage` + `portalTokenStorage` + refresh), `frontendHost.ts` (gate de produção), `pwaInstall.ts`, `featureFlags.ts` (`GOOGLE_INTEGRATION_ENABLED`), `useTheme`, `useUserProfile`, `QueryProvider`, `ThemeProvider`. Escopo Flutter: sim (contratos de rede e sessão).

### components-ui
`src/components/` — primitivos `avatar`, `button` (CVA), `card`, `scroll-area`, `shimmer`, `textarea`; `InstallPWAButton`, `RegisterSW`. Depende de Radix, `src/lib/utils.ts`. Escopo Flutter: referência visual.

### lib
`src/lib/utils.ts` — `cn()` e `generateId()`.

### public-pwa
`public/` — `manifest.json` (standalone, retrato), `sw.js` (install/activate/fetch), ícones 192/512, marcas (RunMind, Strava, Garmin Connect IQ), imagens. Escopo Flutter: ativos de marca.

### deploy
`Dockerfile`, `cloudbuild.yaml`, `scripts/deploy.sh`, `.github/workflows/deploy.yml`. Escopo Flutter: não.

## App do corredor (referência para o Flutter)

### auth
Login sem senha (Google, Strava, Garmin): `LoginPage`, `AuthLayout`, `SocialLoginButton`, `PlatformButton`, `LoginDivider`; `useAuth` (login por provedor, logout, `isAuthenticated`, perfil do JWT); `authApi`. Depende de `shared`, `strava`, `garmin`.

### onboarding
`OnboardingFlow`, `WelcomeStep`, `QuestionStep` (+ `ChipSelect`, `OptionButton`, `ScaleInput`, `TextareaInput`, `TimeInput`, `YesNoInput`), `IntegrationsStep`, `ProgressBar`, `OnboardingNavigation`, `AhaMomentScreen`, `PlanilhaScreen`; `useOnboarding`, `useSpreadsheetDownload`; `onboardingApi`; `goalToDistancia`; `i18n/translations.ts`, `theme.ts`, ícones próprios.

### chat
`Chat` (guarda de auth, checagem de perfil, `IntegrationAlertDialog`), `ChatHeader`, `MessageList`, `MessageBubble` (HTML de blocos, botão de upgrade), `ChatInput`, `AttachmentButton`, `ImagePreview`, `TypingIndicator`, `MessageSkeleton`, `WelcomeScreen` (sugestões); `Sidebar/*` (menu lateral: Chat, Plano de treino, Eventos; conversas; projetos com `IconPicker`, `CreateProjectModal`); hooks `useChat`, `useChatInput`, `useChatScroll`, `useConversations`, `useProjects`, `useSidebar`, `useImageAttachments`, `useTypingEffect`; `chatApi`, `projectsApi`; `imageValidation`.

### my-group
`MyGroupScreen` (rota `/group`, "Plano de treino"), `GroupCalendar`, `WeekDayList`, `WeekPreview`; `useMyGroup`, `useSkipDia`, `useRetryTeste3km`; `myGroupApi`; `currentWeek`, `workoutType`.

### events
`EventsScreen`, `EventCard`; `useEvents`; `eventsApi`.

### training
`TrainingLayout`, `BottomTabs` (Dashboard/Semana/Histórico), `TrainingHeader`, `FAB` arrastável; `dashboard/*` (`DashboardScreen`, `LastActivityCard`, `MetricCard`, `StravaConnectCTA`), `week/*`, `history/*` (`HistoryScreen`, `ActivityDetailScreen`, `HRZonesChart`, `SplitsTable`, filtros), `workout/*`, `placeholders/*`; hooks `useInfiniteActivities`, `useWeekNavigation`, `useDraggable`, `useFABPosition`. Dados do Strava via `strava`. Não aparece no menu lateral.

### settings
`IntegrationsSection`, `IntegrationCard`, `PlansSection`, `InstallAppSection`; a página `/settings` compõe também `runPoints`, `subscription`, `whatsapp-cta`, `whatsapp-device`, `account`.

### strava
`useStrava`, `useStravaActivities`; `stravaApi` (login, conexão, status, desconexão), `stravaActivitiesApi` (Strava API v3); `oauth.ts` (URL + `state`).

### garmin
`useGarmin`; `garminApi`; `oauth.ts`.

### google-health
`useGoogleHealth`; `googleHealthApi`; tipos. Ligado por `GOOGLE_INTEGRATION_ENABLED`.

### integration-alert
`IntegrationAlertDialog`, `useIntegrationAlert` (abre quando nenhuma integração está conectada; dispensa persistível). Depende de `strava`, `garmin`, `google-health`. Ainda não commitado.

### subscription
`useSubscription`, `useUserTier`; `subscriptionApi` (planos, tier, checkout, portal).

### runPoints
`ConsumptionSection`, `useRunPointsStatus`; `runPointsApi` (`/api/v1/mana/status` no chat-agent).

### promoCode
`PromoCodeInput`, `usePromoCode`; `promoCodeApi`.

### triage
`useReportSinal`; `triageApi` (`POST /api/v1/corredor/triage`).

### whatsapp-cta
`WhatsAppCTA`, `WhatsAppCTAButton` (`wa.me` com token), `WhatsAppQR` (`qrcode.react`); `useWhatsAppInitToken`; `whatsappCtaApi`; i18n.

### whatsapp-device
`WhatsAppDeviceSection`, `WhatsAppDeviceCard`, `UnlinkConfirmModal`; `useWhatsAppDevice` (reauth e nova tentativa); `whatsappDeviceApi`; i18n.

### account
`AccountSection`, `DeleteAccountSection`, `DeleteAccountModal`; `useDeleteAccount`; `accountApi`.

## Fora do escopo da reescrita Flutter

### landing
`LandingPage`, `LandingHeader`, `HeroSection`, `HowItWorksSection`, `ConversationSection`, `TrainerSection`, `PlansSection`, `AboutSection`, `FaqSection`, `ClosingSection`, `LandingFooter`; `content.ts`. Site web (rota `/`).

### waitlist
`WaitlistModal`, `LoginModal`, `LaunchCountdown`; `useLaunchCountdown`, `useModalDismiss`; `waitlistApi`, `waitlist.schema.ts`, `launch.ts` (`2027-01-04T00:00:00-03:00`). Parte da landing.

### portal-auth
Login do portal e token separado; `portalAuthApi`.

### portal-accounts
CRUD de usuários do portal.

### portal-events
CRUD de eventos (`EventFormModal`).

### portal-promo-codes
Criar/listar/desativar códigos promocionais.

### portal-waitlist
Lista de inscritos na espera.

### portal-trainer
Portal do treinador: grupos (`GroupsDashboard`, `GroupCard`, `GroupDetailPage`), classificação, atribuição manual, plano do grupo, triagem, fila de exceções. Arquivos com alterações não commitadas.

### portal-coaching
`TrainerPortal`: perfis de coaching, regras, atletas e overrides.
