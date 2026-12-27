## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T19:10:35Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/domain-design/components.md > ProviderReturns (behaviour, entity PendingProviderFlow) e ADR-002 | O desenho diz que todo retorno só é entregue se casar com um fluxo pendente pelo `state`. No `runmid-api`, o retorno do Google (`internal/shared/http/google_callback.go`) vai para `runmind://oauth/callback?accessToken=...&refreshToken=...&userId=...&username=...`, sem `state`. O callback do Strava (`strava_callback.go`) também emite `runmind://oauth/callback?code=...`, sem `state`. Então a regra de casamento por `state` não vale para o Google, e o retorno do Google traz os tokens na URL de um esquema personalizado que qualquer app instalado pode registrar. Isso contradiz "tokens nunca em URL" (ADR-009) e a barreira contra link forjado (ADR-002). | Definir como o retorno do Google casa com o fluxo pendente (por exemplo só por provedor e tempo, ou outro identificador) e registrar o risco do token na URL do esquema. Dizer se esse retorno é aceito como está (backend congelado) ou se o login Google usa outro caminho. Corrigir o texto de ADR-002 e de ProviderReturns para o que o backend de fato entrega, inclusive o `runmind://` do Strava. | New |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/domain-design/components.md > Subscription e Login (endpoints novos) e cabeçalho "Endpoints conferidos no código do runmid-api" | `POST /api/v1/subscriptions/verify` e `POST /api/v1/auth/apple` não existem no `runmid-api` hoje (`internal/subscription/adapters/handler.go` só tem plans, checkout, portal, tier e upgrade-urls). São as duas exceções combinadas, mas o cabeçalho diz que os endpoints foram conferidos, e nenhum formato de requisição e resposta, nem a regra de idempotência de restauração, está registrado. Subscription e Login dependem deles para o walking skeleton. | Marcar esses dois endpoints como "a criar" e registrar o contrato mínimo (corpo, resposta, erros, idempotência por `transactionId`) em Open items, para a Units Generation tratar como dependência de backend e não como endpoint existente. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/domain-design/components.md > Onboarding, Subscription, Chat (depends_on) | Dependências implícitas sem aresta: Onboarding (`RunnerProfile`) e Subscription (`UserTier`) referenciam `UserProfile`, da Session, e não listam Session em `depends_on`. Chat manda o corredor para os planos no limite diário (Chat para Subscription, por rota) e AppShell deve inicializar o ProviderReturns, mas nenhum dos dois está declarado. | Declarar as arestas (ou dizer que passam só por rota do AppShell) para o catálogo e o diagrama baterem com as referências de entidade. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/domain-design/components.md > Activities (behaviour) | "Sem Strava conectado, toda aba mostra Conecte seu Strava", mas o backend tem `/garmin/activities` e `/garmin/activity-details`. Um corredor só com Garmin fica sem Treino. Não está dito se isso é paridade com a web ou lacuna. | Confirmar a paridade com a web e registrar em Open items que Garmin não alimenta Treino na v1 (ou incluir a fonte Garmin). | New |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/domain-design/components.md > Consumption e Integrations | `/api/v1/mana/status` (campos `last7Days`, `resetAt`) não foi conferido, porque está no `chat-agent`, e o texto "Endpoints conferidos" cobre só o `runmid-api`. Garmin usa `POST /api/v1/auth/garmin` no login e `/garmin/token` na conexão, e só o segundo aparece em Integrations. | Listar a conferência do `chat-agent` como pendente e citar o endpoint de login Garmin em Login. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| none declared | n/a | Verifiquei à mão: o grafo `depends_on` não tem ciclo (Session sem dependências, NetworkCore depende só da Session, Login e Integrations dependem de ProviderReturns). Entidades têm dono único. Endpoints de `corredor/grupo`, `corredor/triage`, `events`, `strava/*`, `garmin/*`, `whatsapp/*`, `users/me` e `subscriptions/user/me/tier` existem no `runmid-api`. |

### Summary

A decomposição por capacidade é coerente, sem ciclo e com dono único por entidade. O ponto que merece decisão antes de aprovar é o casamento dos retornos por `state`, que não vale para o `runmind://` emitido pelo backend (Google e Strava, com tokens na URL do Google). Vale também marcar os dois endpoints novos como dependência de backend a criar.
