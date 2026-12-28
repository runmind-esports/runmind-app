# Monitoramento — U13 u13-conta-whatsapp

Fontes: `construction/u13-conta-whatsapp/nfr-design/security-design.md` (security-design), "Sentry" e "Código de autorização da Apple"; `performance-design.md` (performance-design), "Tempos limite e saídas"; `logical-components.md` (logical-components); `construction/u13-conta-whatsapp/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary); o monitoramento da U1; o `runmid-api` (`internal/shared/http/router.go`, sem log de pedido em produção), conferido em 27/dez/2026.

Sem alerta automático (decisão da U1).

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| `AccountFailure` por status e `code` | Sentry, `environment` = `prod` | segundo `REAUTH_REQUIRED` seguido = problema no `Reauthenticator` | exclusão sem beco (NFR4.12) |
| `DELETE /users/me` por status | log de pedidos do Cloud Run do `runmid-api` no Cloud Logging | 5xx acima de zero é investigado | a conta pode ter sido apagada só em parte |
| Erro da limpeza local (só o tipo) | Sentry | qualquer ocorrência é lida | indica marca `runmind_wipe_pending` gravada (NFR4.15) |
| `WhatsAppFailure` por endpoint e status | Sentry | lido a cada versão | cartão W8 |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático (decisão da U1) | — | o mantenedor, a cada versão e a cada degrau do rollout |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Exclusões que terminam na L3 depois de 200 | 100% (NFR4.15) | conferido na rodada em aparelho da U14 |
| Sessões sem crash no `prod` | o critério da U14 (NFR7.2) | cada degrau do rollout |

## Logs & Tracing

- **Nunca no Sentry nem no log:** corpo de pedido ou resposta, `appleAuthorizationCode`, `walink`, token `runmid-init-...`, número de telefone (NFR8.4). O teste com transporte falso fica no plano de código.
- **Cloud Logging:** consulta salva por `httpRequest.requestUrl` com `/users/me` e `/whatsapp/`, agrupada por `httpRequest.status`, sobre o log que o Cloud Run já grava.
- **Sem rastreamento de desempenho.**
