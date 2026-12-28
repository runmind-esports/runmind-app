# Monitoramento — U12 u12-assinatura-consumo

Fontes: `construction/u12-assinatura-consumo/nfr-design/security-design.md` (security-design), "Sentry sem identificadores de compra"; `performance-design.md` (performance-design), "Quando concluir na loja" e "Repetição do `/verify`"; `logical-components.md` (logical-components); `construction/u12-assinatura-consumo/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 2; o monitoramento da U1; o `runmid-api` (`internal/shared/http/router.go`: o `gin.Logger` só liga em desenvolvimento, então a contagem por endpoint vem do log de pedidos do próprio Cloud Run), conferido em 27/dez/2026.

Sem alerta automático (decisão da U1). O mantenedor lê os números abaixo a cada versão e a cada degrau do rollout.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| `PurchaseFailure` por `code` (`INVALID_RECEIPT`, `PRODUCT_UNKNOWN`, `PURCHASE_OWNED_BY_OTHER_ACCOUNT`, `STORE_UNAVAILABLE`) | Sentry, `environment` = `prod` | `PRODUCT_UNKNOWN` acima de zero = ID divergente entre loja, app e servidor | confere produtos e `/verify` |
| `/verify` por status (2xx, 422, 503) | log de pedidos do Cloud Run do `runmid-api` no Cloud Logging, filtro pelo caminho | 503 frequente = loja ou U4 com problema | sem mudar o backend |
| Compras reembolsadas pelo Play por falta de reconhecimento | Play Console, pedidos | acima de zero fora dos 422 esperados = a fila não está concluindo | NFR4.5, NFR4.9 |
| Compras e restaurações por produto | App Store Connect e Play Console, relatórios de assinatura | lido a cada degrau | confere que o funil abre |
| Erros do Consumo (`/mana/status`, `/mana/history`) | Sentry | lido a cada versão | o `chat-agent` fora do ar afeta só essa tela |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| — | sem alerta automático (decisão da U1) | — | o mantenedor, a cada versão e a cada degrau |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| `/verify` sem 5xx, sobre os pedidos do app | ≥ 99% [assumption: meta proposta, para confirmar no degrau Internal] | cada degrau do rollout (7 dias) |
| Compras pagas sem reembolso automático do Play, fora dos 422 | 100% | cada degrau |
| Sessões sem crash no `prod` | o critério da U14 (NFR7.2) | cada degrau |

## Logs & Tracing

- **Sentry:** só `PurchaseFailure`; o `PurchaseDetails`, o corpo do `/verify` e do `/promo-codes/validate` e o saldo de RunPoints nunca vão (NFR8.3). O teste com transporte falso fica no plano de código.
- **Cloud Logging:** consulta salva no projeto do `runmid-api` com `httpRequest.requestUrl` contendo `/subscriptions/verify`, agrupada por `httpRequest.status`. É leitura do log que o Cloud Run já grava; nenhum deploy.
- **Sem rastreamento de desempenho** (como na U1).
