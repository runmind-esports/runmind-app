# Documentação de API — runmid-app

Este repositório é um **frontend puro** — não expõe endpoints próprios (sem Route Handlers/API Routes do Next.js identificados). Toda "API" aqui documentada é a superfície **consumida** pelos clientes Axios, organizada por backend de destino. Os contratos (tipos de request/response) são os definidos no lado do frontend (TypeScript); o backend real (`runmid-api`, `cara-cracha`, `chat-agent`, backoffice) vive em repositórios separados e não foi escaneado.

## Clientes HTTP (`src/shared/lib/apiClient.ts`)

| Cliente | Env var | Auth | Refresh em 401 | Observação |
|---|---|---|---|---|
| `apiClient` | `NEXT_PUBLIC_API_URL` | Bearer JWT (`runmind_access_token`) | Sim | Genérico, pouco usado diretamente pelas features atuais |
| `authApiClient` | `NEXT_PUBLIC_AUTH_API_URL` | — | — | Usado só para `POST /api/auth/refresh` |
| `runmidApiClient` | `NEXT_PUBLIC_RUNMID_API_URL` | Bearer JWT | Sim (ignora `REAUTH_REQUIRED`) | Maioria das features de consumidor |
| `chatApiClient` | `NEXT_PUBLIC_CHAT_API_URL` | Bearer JWT | Não (sem redirect automático) | Chat e mana |
| `backofficeApiClient` | `NEXT_PUBLIC_BACKOFFICE_API_URL` | Bearer JWT (mesmo token do consumidor) | Não | Analytics de mana |
| `portalApiClient` | `NEXT_PUBLIC_RUNMID_API_URL` | Bearer JWT (`runmind_portal_access_token`) | Não (401/403 limpa token e redireciona) | Portal admin/trainer — **foco desta intent** |

## Superfície Interna Consumida — Portal (foco da intent)

### Autenticação do portal (`portal-auth`)

| Método | Endpoint | Request | Response | Cliente |
|---|---|---|---|---|
| POST | `/api/v1/portal/auth/login` | `{ email, password }` | `{ accessToken }` (JWT com claims `sub`, `email`, `role`, `exp`) | `portalApiClient` |

### Perfis e regras de coaching (`portal-coaching`)

| Método | Endpoint | Request | Response |
|---|---|---|---|
| GET | `/api/v1/trainer/profiles` | — | `{ profiles: CoachingProfile[] }` |
| POST | `/api/v1/trainer/profiles` | `{ slug } & ProfileInput{name, description}` | `CoachingProfile` |
| PATCH | `/api/v1/trainer/profiles/{slug}` | `ProfileInput` | `CoachingProfile` |
| DELETE | `/api/v1/trainer/profiles/{slug}` | — | 204 |
| POST | `/api/v1/trainer/profiles/{slug}/rules` | `RuleInput` | `Rule` |
| GET | `/api/v1/trainer/athletes` | — | `{ athletes: AthleteSummary[] }` |
| GET | `/api/v1/trainer/athletes/{userId}` | — | `AthleteDetail` |
| PATCH | `/api/v1/trainer/athletes/{userId}/profile` | `{ slug }` | 204 |
| POST | `/api/v1/trainer/athletes/{userId}/overrides` | `RuleInput` | `Rule` |
| PATCH | `/api/v1/trainer/rules/{id}` | `RuleInput` | `Rule` |
| DELETE | `/api/v1/trainer/rules/{id}` | — | 204 |
| POST | `/api/v1/trainer/rules/{id}/confirm` | — | `Rule` (status → `ok`) |

**Contratos (`coaching.types.ts`)**:
```ts
interface Rule { id, title, status: 'ok'|'review', when, what, exceptions?, example?: {context?, without?, with?}, meta? }
interface CoachingProfile { slug, name, description, rules: Rule[] }
interface AthleteSummary { userId, name, email, profileSlug?, goal?, overrideCount }
interface AthleteDetail { userId, name, email, goal?, profile?: {slug,name,description}, overrides: Rule[] }
interface RuleInput { title, when, what, exceptions?, example? }
interface ProfileInput { name, description }
```

**Gap confirmado**: nenhum endpoint acima cobre classificação automática, planos de 12 semanas, sinais clínicos/segurança, ou fila de exceções consolidada — estes precisam ser desenhados do zero (ver `developer-scan.md` → Handoff Summary).

### Contas do portal — admin (`portal-accounts`)

| Método | Endpoint | Request | Response |
|---|---|---|---|
| GET | `/api/v1/admin/portal-users` | — | `{ users: PortalAccount[] }` |
| POST | `/api/v1/admin/portal-users` | `CreatePortalAccountInput{email, role, password}` | `PortalAccount` |
| PUT | `/api/v1/admin/portal-users/{id}` | `{email, role, password?}` | `PortalAccount` |
| DELETE | `/api/v1/admin/portal-users/{id}` | — | 204 |

`PortalAccount`: `{ id, email, role: 'admin'|'trainer', createdAt, updatedAt }`

### Códigos promocionais — admin (`portal-promo-codes`)

| Método | Endpoint | Request | Response |
|---|---|---|---|
| GET | `/api/v1/admin/promo-codes` | — | `{ promoCodes: PromoCodeAdmin[] }` |
| POST | `/api/v1/admin/promo-codes` | `CreatePromoCodeInput` | `PromoCodeAdmin` |
| PATCH | `/api/v1/admin/promo-codes/{id}/deactivate` | `{ stripePromotionCodeId }` | 204 |

## Superfície Interna Consumida — Demais Features (contexto, não foco da intent)

| Feature | Endpoints principais |
|---|---|
| `auth` | `GET /api/v1/auth/google` |
| `chat` | `POST /api/v1/chat/message[/attachment(s)]`, `GET/POST/PATCH/DELETE /api/v1/chat/conversations[/:id][/title]`, `GET /api/v1/mana/status` |
| `chat` (projects) | `POST/GET/PUT/DELETE /api/v1/chat/projects[/:id]`, `PATCH /api/v1/chat/conversations/:id/move` |
| `strava` | `POST /api/v1/strava/token`, `POST /api/v1/auth/strava`, `GET /api/v1/strava/access-token`, `DELETE /api/v1/strava/disconnect` |
| `strava` (atividades) | Chamada **direta** à API pública Strava (`https://www.strava.com/api/v3/*`) usando o access-token obtido acima |
| `google-health` | `GET /api/v1/googlehealth/auth-url`, `POST /api/v1/googlehealth/token`, `GET /api/v1/googlehealth/status`, `DELETE /api/v1/googlehealth/disconnect` |
| `whatsapp-cta` | `POST /api/v1/whatsapp/init-token` |
| `whatsapp-device` | `GET /api/v1/whatsapp/device`, `DELETE /api/v1/whatsapp/device` (gate `REAUTH_REQUIRED`) |
| `subscription` | `GET /api/v1/subscription/plans`, `POST /api/v1/subscription/checkout`, `POST /api/v1/subscription/portal`, `GET /api/v1/subscriptions/user/me/tier` |
| `promoCode` (consumidor) | `POST /api/v1/promo-codes/validate`, `POST /api/v1/promo-codes/pending` |
| `account` | `DELETE /api/v1/users/me` (⚠ não implementado no backend, ver débitos técnicos) |
| `onboarding` | `POST /api/v1/training/profile`, `GET /api/v1/training/profile/spreadsheet`, `GET /api/v1/training/profile` |
| `runPoints` | `GET /api/v1/mana/status` (via `chatApiClient`), `GET /api/v1/mana/analytics/daily` (via `backofficeApiClient`) |

## API Externa Direta

- **Strava API v3** (`https://www.strava.com/api/v3`) — consumida diretamente do browser via `fetch` em `stravaActivitiesApi.ts`, autenticada com um access token de curta duração obtido do backend próprio. Endpoints: `/athlete/activities`, `/athletes/{id}/stats`, `/athlete`, `/activities/{id}`, `/activities/{id}/laps`, `/activities/{id}/zones`.

## Autorização

- Não há um middleware central de autorização (`middleware.ts`) — cada layout/página de portal implementa seu próprio guard client-side (`useEffect` checando `isAuthenticated` + `role`, com `router.replace('/portal/login')` caso falhe). Isso significa que a autorização real (o que o backend de fato aceita) só é garantida server-side pelo `runmid-api`; o frontend apenas evita flicker de UI indevido — qualquer tela nova do Portal do Treinador deve assumir que a validação de papel no cliente é cosmética e o backend precisa validar `role: 'trainer'` em cada endpoint novo.
