# Monitoramento — U6 u6-integracoes

Fontes: `construction/u6-integracoes/nfr-design/security-design.md` (security-design), "Relatório de erro e rollout", e `reviews/review-01.md` (R-03); `performance-design.md` (performance-design); `logical-components.md` (logical-components); `construction/u6-integracoes/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `construction/u1-esqueleto/infrastructure-design/monitoring-design.md`.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Eventos `integration_failed` por `provider`, `action`, `errorClass` e versão | Sentry, `environment` = prod | lido em cada degrau | onde a conexão falha |
| `strava_token_requests` (contador, rótulos `status` e `client`) | métrica de log no `runmid-api`, filtro `httpRequest.requestMethod="POST" AND httpRequest.requestUrl=~"/api/v1/strava/token"`; `client` extraído de `httpRequest.userAgent` | — | numerador da reconexão e linha de base do Capacitor |
| Abertura da aba | medição manual na rodada em aparelho | ≤ 2 s em 4G por medição [assumption] | NFR9.1; passou, quem olha é o backend |

## Separação do app novo e do Capacitor (R-03)

| Plano | Como | Quando vale |
|---|---|---|
| A | `httpRequest.userAgent` do log de requisição do Cloud Run: o cliente HTTP do Dart manda `Dart/<versão> (dart:io)` [assumption: o `dio` com o adaptador padrão não troca o cabeçalho], e o Capacitor manda o `User-Agent` do WebView | conferido na primeira amostra de logs depois de um build interno |
| B | se o plano A não separar: o `ApiClient` da U1 passa a mandar `User-Agent: RunMind/<versão> (<ios\|android>)`, e a comparação usa só os pedidos depois desse build | mudança só no app; o backend não muda |

- **Linha de base:** taxa de 2xx de `POST /api/v1/strava/token` do Capacitor nos 14 dias antes do primeiro degrau. A métrica de log só conta a partir da criação, então ela é criada **pelo menos 14 dias antes** do primeiro degrau; sem isso, a linha de base é contada à mão no Logs Explorer.
- A métrica de log é configuração de monitoramento no projeto, não mudança no `runmid-api` (C-T1).

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático (decisão Q2 da U1) | — | o mantenedor lê o Sentry e a métrica em cada degrau |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Sucesso de reconexão do Strava no app novo: 2xx em `/strava/token` ÷ (2xx + `integration_failed` de `connect` do Strava) | não abaixo da linha de base do Capacitor (critério de rollout da Operação) | cada degrau (7 dias) |

## Logs & Tracing

- Sem log remoto além do Sentry; `code`, `state` e `verifier` nunca saem do aparelho.
- Sem tracing. Painel: a visão do Sentry filtrada por `message:"integration_failed"`, agrupada por `provider` e `action`.
