# Documentação de APIs — runmid-app

O app não expõe API própria (não há `src/app/api/`). Tudo abaixo são APIs **consumidas**, extraídas dos `services/*Api.ts`, dos callbacks e de `shared/lib/apiClient.ts`. Todas usam JSON e `Authorization: Bearer <JWT>` injetado por interceptor, salvo indicação.

## Clientes HTTP

| Cliente | Variável | Serviço | 401 |
|---|---|---|---|
| `runmidApiClient` | `NEXT_PUBLIC_RUNMID_API_URL` | runmid-api | refresh via cara-cracha, exceto `code: REAUTH_REQUIRED`; falha → `/login` |
| `chatApiClient` | `NEXT_PUBLIC_CHAT_API_URL` | chat-agent | só rejeita (sem refresh) |
| `authApiClient` | `NEXT_PUBLIC_AUTH_API_URL` | cara-cracha | — |
| `portalApiClient` | `NEXT_PUBLIC_RUNMID_API_URL` | runmid-api (portal) | 401/403 → limpa token e vai para `/portal/login` |
| `apiClient` | `NEXT_PUBLIC_API_URL` | geral | refresh; **sem uso encontrado** |
| `backofficeApiClient` | `NEXT_PUBLIC_BACKOFFICE_API_URL` | backoffice | **sem uso encontrado** |

## runmid-api — app do corredor (no escopo da reescrita)

| Método | Caminho | Módulo | Uso |
|---|---|---|---|
| GET | `/api/v1/auth/google` | auth | devolve `{ url }` de autorização; callback recebe `accessToken`, `refreshToken`, `userId`, `username` na query |
| POST | `/api/v1/auth/strava` | strava | login primário via Strava (troca de `code`) |
| POST | `/api/v1/strava/token` | strava | conectar Strava a conta existente (pode trazer novo par JWT) |
| GET | `/api/v1/strava/access-token` | strava | status da conexão + access token para chamar a Strava API |
| DELETE | `/api/v1/strava/disconnect` | strava | desconectar |
| POST | `/api/v1/auth/garmin` | garmin | login primário via Garmin (troca de código; URL de autorização montada em `garmin/utils/oauth.ts` com `redirect_uri` `/auth/garmin/callback`) |
| POST | `/api/v1/garmin/token` | garmin | conectar Garmin a conta existente |
| GET | `/api/v1/garmin/status` | garmin | `GarminStatus` |
| DELETE | `/api/v1/garmin/disconnect` | garmin | |
| GET | `/api/v1/googlehealth/auth-url` | google-health | |
| POST | `/api/v1/googlehealth/token` | google-health | |
| GET | `/api/v1/googlehealth/status` | google-health | |
| DELETE | `/api/v1/googlehealth/disconnect` | google-health | |
| GET | `/api/v1/training/profile` | onboarding, callbacks, chat | `RunnerProfileResponse`; 404/ausência → onboarding |
| POST | `/api/v1/training/profile` | onboarding | `SaveProfileRequest` (nível, km/semana, pace 5k, `teste3kmSegundos`, `distanciaObjetivo`, dias, lesões, preferências) |
| GET | `/api/v1/training/profile/spreadsheet` | onboarding | download da planilha |
| GET | `/api/v1/corredor/grupo` | my-group | `MyGroupResponse` (grupo, semanas, dias) |
| POST | `/api/v1/corredor/grupo/dias/skip` | my-group | `{ semana, diaIndex }` |
| POST | `/api/v1/corredor/triage` | triage | reportar sinal → `TriageCase` |
| GET | `/api/v1/events` | events | `{ events }` (título, data, local, distâncias, `registrationUrl`, desconto) |
| GET | `/api/v1/subscription/plans` | subscription | planos `pro`/`premium` |
| GET | `/api/v1/subscriptions/user/me/tier` | subscription | `{ tier: free/pro/premium, status }` |
| POST | `/api/v1/subscription/checkout` | subscription | URL de checkout |
| POST | `/api/v1/subscription/portal` | subscription | URL do portal de cobrança |
| POST | `/api/v1/promo-codes/validate` | promoCode | `PromoCodeValidation` |
| POST | `/api/v1/promo-codes/pending` | promoCode | registra código pendente |
| POST | `/api/v1/whatsapp/init-token` | whatsapp-cta | token para `wa.me/{número}?text=runmid-init-{token}` |
| GET/DELETE | `/api/v1/whatsapp/device` | whatsapp-device | ver/desvincular aparelho; DELETE pode responder 401 `REAUTH_REQUIRED` |
| DELETE | `/api/v1/users/me` | account | excluir conta (reauth antes) |
| POST | `/api/v1/waitlist` | waitlist | inscrição na lista de espera (landing, fora do escopo) |

## chat-agent (no escopo da reescrita)

| Método | Caminho | Uso |
|---|---|---|
| POST | `/api/v1/chat/message` | `{ message, conversationId? }` → `{ response, timestamp, conversationId, title }`; 429 = limite diário |
| POST | `/api/v1/chat/message/attachment` | multipart, uma imagem |
| POST | `/api/v1/chat/message/attachments` | multipart, várias imagens |
| POST | `/api/v1/chat/conversations` | criar conversa |
| GET | `/api/v1/chat/conversations/list` | `{ conversations, total, page, limit }` |
| GET / DELETE | `/api/v1/chat/conversations/{id}` | carregar / excluir |
| POST | `/api/v1/chat/conversations/{id}/message` | mensagem numa conversa |
| PATCH | `/api/v1/chat/conversations/{id}/title` | renomear |
| PATCH | `/api/v1/chat/conversations/{id}/move` | `{ projectId \| null }` |
| GET / POST | `/api/v1/chat/projects` | listar / criar `{ name, icon }` |
| PUT / DELETE | `/api/v1/chat/projects/{id}` | editar / excluir |
| GET | `/api/v1/mana/status` | `{ current, max, reset_at }` (exibido como RunPoints) |

`response` pode ser texto puro ou JSON `{ blocks: [...] }` com `type` `paragraph` (`content`), `list` (`items[].content`) ou `video` (`url`, `thumbnail`, `content`; só YouTube).

## cara-cracha

| Método | Caminho | Uso |
|---|---|---|
| POST | `/api/auth/refresh` | `{ refreshToken }` → `{ accessToken, refreshToken }`. Comentário em `apiClient.ts`: responde 404 em produção. |

## Strava (externo, direto do navegador)

- `https://www.strava.com/oauth/authorize` — montado em `strava/utils/oauth.ts` com `NEXT_PUBLIC_STRAVA_CLIENT_ID` e `state`.
- `https://www.strava.com/api/v3` — atividades (`strava/services/stravaActivitiesApi.ts`), usadas em `training`.

## Portal (fora do escopo da reescrita Flutter)

Base runmid-api, token `runmind_portal_access_token` (7 dias, sem refresh).

- `POST /api/v1/portal/auth/login`
- Admin: `GET/POST /api/v1/admin/portal-users`, `PUT/DELETE /api/v1/admin/portal-users/{id}`; `GET/POST /api/v1/admin/events`, `PUT/DELETE /api/v1/admin/events/{id}`; `GET/POST /api/v1/admin/promo-codes`, `PATCH /api/v1/admin/promo-codes/{id}/deactivate`; `GET /api/v1/admin/waitlist`.
- Treinador: `GET /api/v1/trainer/groups`, `GET /api/v1/trainer/groups/{id}`, `PUT /api/v1/trainer/groups/{id}/plan`, `POST /api/v1/trainer/groups/{grupoId}/assign-manual`; `POST /api/v1/trainer/classification/run`, `GET /api/v1/trainer/classification/{corredorId}`; `GET /api/v1/trainer/exceptions`; `GET/POST /api/v1/trainer/triage`, `GET/PATCH /api/v1/trainer/triage/{id}`; coaching: `GET/POST /api/v1/trainer/profiles`, `PATCH/DELETE /api/v1/trainer/profiles/{slug}`, `POST /api/v1/trainer/profiles/{slug}/rules`, `PATCH/DELETE /api/v1/trainer/rules/{id}`, `POST /api/v1/trainer/rules/{id}/confirm`, `GET /api/v1/trainer/athletes`, `GET /api/v1/trainer/athletes/{userId}`, `PATCH /api/v1/trainer/athletes/{userId}/profile`, `POST /api/v1/trainer/athletes/{userId}/overrides`.

## Erros

Erros viram strings em pt-BR no estado dos hooks; `console.error` com prefixo. Códigos tratados: 401 (refresh/redirect), 401 `REAUTH_REQUIRED` (WhatsApp/conta), 403 (portal), 429 (limite do chat). Tipo comum `ApiErrorResponse { error, code }` (onboarding).
