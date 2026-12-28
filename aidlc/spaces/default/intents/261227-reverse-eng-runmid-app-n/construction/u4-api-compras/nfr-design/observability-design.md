# Desenho de observabilidade — U4 u4-api-compras

Fontes: `construction/u4-api-compras/nfr-requirements/observability-requirements.md` (observability-requirements), `security-requirements.md` (NFR2.9), `reliability-requirements.md` (NFR7.4) e `reviews/review-01.md` (R-03, R-04); `construction/u4-api-compras/functional-design/rules.md`, BR6.2; `construction/u3-api-apple/nfr-design/observability-design.md`, para seguir o mesmo formato; `reliability-design.md` e `security-design.md` desta etapa. Código conferido no `runmid-api` em 27/dez/2026: `pkg/logger/logger.go` (`zerolog` JSON no stdout, lido pelo Cloud Logging).

> NFR8.x aqui é local da U4 (logs e alertas do servidor), não o NFR8 (Sentry) do inception (R-04).

## Linhas de log (NFR8.1, NFR8.2, NFR8.5, NFR8.6)

Escritas num `defer` do handler, para sair também em pânico.

**`event=subscription_verify`, uma por `/verify`:**

| Campo | Valores |
|---|---|
| `status` | código HTTP |
| `platform`, `kind`, `product_id`, `environment` | do pedido e da loja |
| `result` | `ok_active`, `ok_pending`, `ok_expired`, `ok_revoked`, `ok_cached`, `INVALID_INPUT`, `PAYLOAD_TOO_LARGE`, `PRODUCT_UNKNOWN`, `INVALID_RECEIPT`, `PURCHASE_OWNED_BY_OTHER_ACCOUNT`, `STORE_UNAVAILABLE`, `INTERNAL` |
| `duration_ms`, `store_ms`, `server_ms`, `store_calls` | tempos (`server_ms` = `duration_ms − store_ms`) e número de chamadas à loja |
| `user_id` | id interno da conta |
| `owner_hash` | 8 caracteres de SHA-256 da `ownership_key`, quando há |
| `error_kind` | só em 5xx: `db_timeout`, `db_error`, `store_timeout`, `store_5xx`, `store_429`, `store_auth`, `panic` |

**`event=store_notification`, uma por notificação:** `status`, `platform`, `notification_type`, `outcome` (`applied`, `ignored_unknown_owner`, `ignored_no_change`, `duplicate` ou o código de erro), `duration_ms`, `owner_hash`, `error_kind`.

**`event=store_signature_rejected`, nível `warn` (NFR8.6):** `platform`, `route`, `reason` (`bad_alg`, `bad_chain`, `bad_oid`, `bad_bundle`, `bad_package`, `bad_iss`, `bad_aud`, `bad_email`, `expired`, `unknown_kid`).

- **Nível:** `info` em 2xx e 4xx; `warn` em 503 e recusas de assinatura; `error` em 500, com `error_kind` (NFR8.5).
- **Nunca:** os valores de NFR2.9 (security-design.md).

## Métricas baseadas em log (NFR8.3)

Filtro base: `resource.type="cloud_run_revision" AND resource.labels.service_name="runmid-api"`.

| Métrica | Filtro extra | Rótulos / valor |
|---|---|---|
| `subscription_verify_requests` | `jsonPayload.event="subscription_verify"` | `result`, `status`, `platform` |
| `subscription_verify_server_ms` | idem | distribuição de `duration_ms − store_ms` (gravado como `server_ms` na própria linha) |
| `store_notifications` | `jsonPayload.event="store_notification"` | `outcome`, `status`, `platform` |
| `store_signature_rejected` | `jsonPayload.event="store_signature_rejected"` | `platform`, `reason` |

**Sucesso do `/verify` (lido em cada degrau do rollout):** `ok_*` ÷ (total − `INVALID_INPUT` − `PAYLOAD_TOO_LARGE`).

## Alertas (NFR8.4) — Cloud Monitoring, por e-mail ao mantenedor

| Alerta | Condição | Janela |
|---|---|---|
| 5xx do `/verify` | `status=~"5.."` e `result!="STORE_UNAVAILABLE"` ÷ total > 5%, com total ≥ 20 | 15 min |
| Loja indisponível | `result="STORE_UNAVAILABLE"` > 10 | 15 min |
| 5xx nos webhooks | `store_notifications{status=~"5.."}` > 5 | 1 h |
| Nenhuma notificação | ausência de `store_notifications` por 72 h, ligado só depois do lançamento [assumption: se o Cloud Monitoring não aceitar ausência de 72 h, usa 24 h a partir de quando houver ao menos 50 assinantes de loja] | 72 h |
| Abuso do `/verify` (R-03) | `subscription_verify_requests` > 200 | 15 min |
| Assinaturas recusadas (R-03) | `store_signature_rejected` > 50 | 15 min |

- **Coerência com o SLO:** o alerta de 5xx do `/verify` usa a mesma regra do SLO de `reliability-design.md` (sem `STORE_UNAVAILABLE`).
- **Teste:** cada alerta é testado uma vez antes da janela (incidente forçado no ambiente de staging ou "testar canal"), e o resultado vai para o plano de lançamento.

## Painel "Compras nas lojas"

Validações por `result` e plataforma; p95 de `server_ms`; notificações por `outcome`; recusas de assinatura por `reason`; conta do SLO de 30 dias.

## Rastreamento (NFR8.7)

Sem tracing distribuído. A correlação entre `/verify` e notificação da mesma assinatura é pelo `owner_hash`.
