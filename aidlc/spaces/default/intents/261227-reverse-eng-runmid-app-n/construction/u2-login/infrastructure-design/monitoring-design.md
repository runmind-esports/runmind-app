# Monitoramento — U2 u2-login

Fontes: `construction/u2-login/nfr-design/security-design.md` (security-design), seção "Relatório de erro e rollout"; `performance-design.md` (performance-design), "Depois do retorno"; `logical-components.md` (logical-components); `construction/u2-login/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); `construction/u1-esqueleto/infrastructure-design/monitoring-design.md` (Sentry sem alerta automático); `construction/u3-api-apple/nfr-design/observability-design.md` (`event=auth_apple`).

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Eventos `login_failed` por `provider`, `stage`, `errorClass` e versão | Sentry, `environment` = prod | lido em cada degrau | onde o login falha |
| Logins Apple bem-sucedidos | painel "Login Apple" da U3 (`result=ok_*`) | — | numerador do sucesso Apple |
| Trocas 2xx em `POST /api/v1/auth/strava` e `/auth/garmin` | log de requisição do Cloud Run do `runmid-api` (`httpRequest.status`, `requestUrl`) | — | numerador do sucesso Strava e Garmin, sem mudar o backend |
| Tempo do retorno aceito à primeira tela | medição manual na rodada em aparelho | ≤ 3 s em 4G por medição [assumption] | NFR9.3; passou, quem olha é o backend |
| Verificação dos App Links | `adb shell pm get-app-links com.br.runmind.app[.staging]` | `verified` | sem isso o retorno abre a web |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático (decisão Q2 da U1) | — | o mantenedor olha o Sentry e os painéis do `runmid-api` em cada versão e em cada degrau |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Sucesso de login por provedor (logins bem-sucedidos ÷ tentativas: sucessos + `login_failed`) | definido no critério de rollout da Operação (NFR7 do inception) | cada degrau (7 dias) |

## Logs & Tracing

- Sem log remoto além do Sentry. URLs de callback, `code`, `state`, `verifier`, `nonce` e tokens nunca saem do aparelho (security-design).
- Sem tracing. A correlação com o backend é pelo horário e pela versão do app.
- Painel: a visão do projeto no Sentry filtrada por `message:"login_failed"`, `environment` e versão, agrupada pela tag `provider`.
