# Desenho de observabilidade — U3 u3-api-apple

Fontes: `construction/u3-api-apple/nfr-requirements/observability-requirements.md` (observability-requirements), `reliability-requirements.md` (reliability-requirements), `security-requirements.md` (security-requirements) e `reviews/review-01.md` (R-02, R-04); `construction/u3-api-apple/functional-design/rules.md`, BR3.3; `reliability-design.md` e `security-design.md` desta etapa. Código conferido no `runmid-api` em 27/dez/2026: `pkg/logger/logger.go` (`zerolog` em JSON no stdout fora de desenvolvimento, lido pelo Cloud Logging); nenhum tracing.

## Linha de log por pedido (NFR8.1, NFR8.4)

Uma linha por pedido, escrita num `defer` do handler, para sair também em pânico (o `defer` registra `result=INTERNAL` e repassa o pânico ao `gin.Recovery()`).

| Campo | Valores |
|---|---|
| `event` | `auth_apple` |
| `status` | código HTTP devolvido |
| `result` | `ok_existing`, `ok_linked`, `ok_created`, `INVALID_INPUT`, `PAYLOAD_TOO_LARGE`, `INVALID_APPLE_TOKEN`, `APPLE_UNAVAILABLE`, `INTERNAL` |
| `reason` | só em 401: `bad_alg`, `no_kid`, `unknown_kid`, `bad_signature`, `bad_iss`, `bad_aud`, `expired`, `no_sub`, `bad_nonce` |
| `keys_fetch` | `hit`, `refreshed`, `cooldown`, `failed` |
| `duration_ms` | do início do handler à resposta |
| `sub_hash` | 8 caracteres de SHA-256 do `sub`, só depois do token conferido |
| `user_id` | id interno da conta, só em `ok_*` |
| `error_kind` | só em 500: `db_timeout`, `db_error`, `token_gen_error`, `panic` |

- **Nível:** `info` em 2xx e 4xx; `error` em 500, com `error_kind`; `warn` em 503.
- **Nunca:** token, código, `nonce`, e-mail, nomes, `sub` inteiro, mensagem de erro de biblioteca (security-design.md).
- **Teste:** captura a saída do `zerolog` num `bytes.Buffer` e confere os campos de cada caminho e a ausência dos valores enviados.

## Métricas baseadas em log (NFR8.2)

Filtro base: `resource.type="cloud_run_revision" AND resource.labels.service_name="runmid-api" AND jsonPayload.event="auth_apple"`.

| Métrica | Tipo | Rótulos / valor |
|---|---|---|
| `auth_apple_requests` | contador | `result` = `EXTRACT(jsonPayload.result)`, `status` = `EXTRACT(jsonPayload.status)` |
| `auth_apple_duration_ms` | distribuição | valor `jsonPayload.duration_ms`, faixas exponenciais de 10 ms a 10 s |

**Sucesso do login Apple (número do rollout, NFR7 do inception):** `ok_*` ÷ (total − `INVALID_INPUT` − `PAYLOAD_TOO_LARGE`), lido no painel em cada degrau.

## Alertas (NFR8.3) — no Cloud Monitoring, por e-mail ao mantenedor

| Alerta | Condição (PromQL sobre as métricas de log) | Janela |
|---|---|---|
| 5xx nossos | `sum(increase(auth_apple_requests{status=~"5..",result!="APPLE_UNAVAILABLE"}[15m])) / sum(increase(auth_apple_requests[15m])) > 0.05` **e** total ≥ 20 pedidos | 15 min |
| Apple indisponível | `sum(increase(auth_apple_requests{result="APPLE_UNAVAILABLE"}[15m])) > 10` | 15 min |
| Pico de token inválido | `sum(increase(auth_apple_requests{result="INVALID_APPLE_TOKEN"}[15m])) > 300` | 15 min |

- **Coerência com o SLO (R-04):** o alerta de 5xx exclui `APPLE_UNAVAILABLE`, como o SLO de `reliability-design.md`. O 503 da Apple tem alerta próprio.
- **Mínimo de 20 pedidos:** evita que 1 erro em 3 logins de madrugada dispare o alerta de 5%.
- **Pico de token inválido:** é o sinal de abuso que substitui o limite de taxa na v1 (security-design.md).
- **Teste do alerta:** uma vez, antes da janela, com pedidos inválidos na revisão de staging ou com o botão "testar canal" e um incidente forçado; o resultado é anotado no plano de lançamento.

## Painel

Um painel "Login Apple" no Cloud Monitoring: pedidos por `result` (empilhado), p50/p95 de `auth_apple_duration_ms`, taxa de sucesso, e a conta do SLO de 30 dias (não 5xx, sem `APPLE_UNAVAILABLE`, sobre o total).

## Rastreamento (NFR8.5)

Não há tracing distribuído: o fluxo é de um serviço só, e o `runmid-api` não tem tracing hoje. A correlação com o app é pelo horário e pela versão do app no Sentry, sem identificador da tentativa.
