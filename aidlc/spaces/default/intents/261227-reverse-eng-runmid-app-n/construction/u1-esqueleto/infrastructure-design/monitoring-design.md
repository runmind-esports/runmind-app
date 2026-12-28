# Monitoramento — U1 u1-esqueleto

Fontes: `construction/u1-esqueleto/nfr-design/security-design.md` (security-design), seção Sentry; `performance-design.md` (performance-design), Arranque; `logical-components.md` (logical-components); `construction/u1-esqueleto/functional-design/functional-spec.md` (functional-spec), seção 11; `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); respostas Q1–Q2 de `infrastructure-design-questions.md`.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| Sessões sem crash | Sentry (Release Health), `environment` = prod | lido a cada versão; o critério de rollout fica com a U14 | estabilidade do app |
| Erros novos por versão | Sentry | lido a cada versão | regressão |
| Tempo até a primeira tela | medição manual no checkpoint da U1 | sem meta na U1 (NFR9.1) | base para a meta antes da U14 |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático [Q2] | — | o mantenedor olha o painel do Sentry a cada versão e a cada degrau do rollout |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Sessões sem crash no `prod` | definido na U14 junto com o critério de rollout | cada degrau do rollout (7 dias) |

## Logs & Tracing

- Sem log remoto além do Sentry; sem rastreamento de desempenho (NFR8.1).
- Log local só em `staging` + debug, sem dado de auth (security-design).
- Painel: a visão padrão do projeto no Sentry, filtrada por `environment` e versão.
