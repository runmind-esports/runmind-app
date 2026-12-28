# Monitoramento do rollout — U14 u14-publicacao-lojas

Fontes: `construction/u14-publicacao-lojas/nfr-design/security-design.md` (security-design), "Controles do rollout"; `construction/u14-publicacao-lojas/nfr-requirements/tech-stack-decisions.md` (NFR7.1 a NFR7.4, NFR8.5, NFR8.6, NFR9.9); `inception/units-generation/unit-of-work.md` (unit-of-work), "### U14" (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), "Endpoints existentes"; o monitoramento da U1; o `runmid-api`, conferido em 27/dez/2026: `internal/shared/http/router.go` (o `gin.Logger` só liga em desenvolvimento), `internal/shared/http/google_callback.go` (`GET /auth/google/callback`), `internal/strava/adapters/handler.go` (`POST /auth/strava`, `POST /strava/token`); `lib/core/network/api_client.dart` do app (o app não manda cabeçalho de versão).

A promoção é da fase de Operação; este desenho diz o que se lê em cada degrau e de onde vem cada número. Sem alerta automático do Sentry (decisão da U1).

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Sessões sem crash do `prod`, por versão | Sentry, saúde da versão (`com.br.runmind.app@X.Y.Z+N`) | ≥ 99,5% e não pior que o degrau anterior [assumption: proposta de NFR7.2] | critério de cada degrau |
| Taxa de crash percebida e de ANR | Play Console, Android vitals | abaixo dos limites de mau comportamento do Play (1,09% crash, 0,47% ANR) | o Play reduz a visibilidade acima deles |
| Crashes do iOS | App Store Connect / Xcode Organizer | lido em cada degrau | o Sentry só vê quem abriu o app com rede |
| Sucesso de login | Cloud Logging, log de pedidos do Cloud Run do `runmid-api`: `POST /api/v1/auth/strava` e `POST /api/v1/auth/apple` (U3), sucesso = 2xx; `GET /auth/google/callback`, sucesso = 200 (a página com os tokens) e falha = 302 (todo erro do handler redireciona) | ≥ 95% e não pior que o degrau anterior [assumption: NFR7.2] | critério de cada degrau |
| Sucesso de reconexão do Strava | Cloud Logging, `POST /api/v1/strava/token`; sucesso = 2xx | ≥ 90% e não pior que o degrau anterior [assumption: NFR7.2] | critério de cada degrau |
| Abertura a frio no `prod` | `adb shell am start -W` (TotalTime), média de 5, Android intermediário | ≤ 3 s [assumption: NFR9.9]; acima, vira risco anotado, não bloqueia | NFR9.9 |
| Deploys de backend na janela | lista de revisões do Cloud Run dos quatro serviços | zero revisões novas entre o Internal e o 100% | NFR7.4 |

**Separar o app da web nos logs.** O app não manda cabeçalho de versão, e os mesmos endpoints servem a web. Para os `POST`, a consulta filtra por `httpRequest.userAgent` começando com `Dart/` (o padrão do cliente HTTP do Dart no aparelho) [assumption: confirmar no primeiro dia do Internal]. O callback do Google é aberto pelo navegador do sistema, então o agente é de navegador e não separa app de web; esse número é lido junto com a web, e a comparação entre degraus é o que vale [assumption]. Se nenhuma das duas fontes servir, a fonte fica "sem fonte" e o Internal não começa (NFR8.6).

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Mau comportamento no Android vitals | aviso do próprio Play Console | alta: pausar o rollout | e-mail do mantenedor [assumption: aviso por e-mail ligado no console] |
| Número abaixo do critério num degrau | leitura manual dos três números | alta: pausar o rollout | o mantenedor |
| Revisão nova de backend na janela | leitura manual da lista de revisões | alta: viola `project.md` | o mantenedor |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Sessões sem crash (`prod`) | ≥ 99,5% [assumption] | cada degrau: 7 dias de Internal, 7 dias de 20%, e o 100% |
| Sucesso de login do app | ≥ 95% [assumption] | igual |
| Sucesso de reconexão do Strava do app | ≥ 90% [assumption] | igual |
| No Internal, com poucos testadores | nenhum crash e nenhum login falho sem causa conhecida | os 7 dias do Internal |

## Logs & Tracing

- **Sentry:** cada build de release envia versão, build, `environment` = `prod` e os símbolos (`sentry_dart_plugin`). Antes do envio, um crash forçado no `staging` tem de aparecer com arquivo e linha (NFR8.5).
- **Cloud Logging:** três consultas salvas no projeto do `runmid-api` (login, reconexão do Strava, `/subscriptions/verify` da U12), agrupadas por `httpRequest.status` e filtradas pelo agente do app. Só leitura.
- **Registro:** os três números de cada degrau, com a fonte e a data, vão para `store/release-checklist.md`.
- **Painel:** a saúde da versão no Sentry, o Android vitals e as três consultas; não há painel novo.
