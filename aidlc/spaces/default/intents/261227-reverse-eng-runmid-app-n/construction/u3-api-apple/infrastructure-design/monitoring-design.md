# Monitoramento — U3 u3-api-apple

Fontes: `construction/u3-api-apple/nfr-design/observability-design.md` (observability-design), `reliability-design.md` (reliability-design), `performance-design.md` (performance-design), `scalability-design.md` (scalability-design), `security-design.md` (security-design), `logical-components.md` (logical-components) e `reviews/review-01.md` (R-03); `construction/u3-api-apple/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contrato 1. Código conferido: `runmid-api/pkg/logger/logger.go` (`zerolog` JSON no stdout).

Tudo no Cloud Logging e no Cloud Monitoring do projeto `runmind-483617`. Filtro base das métricas: `resource.type="cloud_run_revision" AND resource.labels.service_name="runmid-api" AND jsonPayload.event="auth_apple"`.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| `auth_apple_requests` (contador, rótulos `result`, `status`) | métrica de log | base dos alertas | volume e resultado de cada login Apple |
| `auth_apple_duration_ms` (distribuição, 10 ms a 10 s, exponencial) | métrica de log, campo `duration_ms` | p95 ≤ 300 ms | NFR9.1; a parte do Neon é a maior do orçamento |
| Sucesso do login Apple | painel: `ok_*` ÷ (total − `INVALID_INPUT` − `PAYLOAD_TOO_LARGE`) | lido em cada degrau do rollout | número do rollout (NFR7 do inception) |
| Latência do Cloud Run na rota | log de requisição (`httpRequest.latency`) | conferência do p95 acima | segunda fonte, sem código |
| Instâncias e reinícios do `runmid-api` | métricas nativas do Cloud Run | sem limite novo | ver migração que falha no arranque |

No PromQL do Cloud Monitoring, as métricas de log aparecem como `logging_googleapis_com:user_auth_apple_requests` e `logging_googleapis_com:user_auth_apple_duration_ms`.

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| 5xx nossos no login Apple | 5xx sem `APPLE_UNAVAILABLE` ÷ total > 5% em 15 min, com total ≥ 20 | alta | canal de e-mail "mantenedor" |
| Apple indisponível | `result="APPLE_UNAVAILABLE"` > 10 em 15 min | média | canal de e-mail "mantenedor" |
| Pico de token inválido | `result="INVALID_APPLE_TOKEN"` > 300 em 15 min | média (sinal de abuso) | canal de e-mail "mantenedor" |

- **Teste dos alertas:** não há `runmid-api` de staging. O teste é feito uma vez, antes da janela, em produção: "enviar notificação de teste" do canal, e 301 pedidos com token inventado para disparar o pico de token inválido (só dão 401, nada é gravado). O resultado vai para o plano de lançamento.
- **Ação de cada alerta:** 5xx nossos → olhar `error_kind` no log; com a janela aberta, sem deploy (`project.md`), o contorno é o 426 no app. Apple indisponível → nada a fazer no servidor; o app mostra L6. Pico → abrir unidade de limite de taxa fora da janela (security-design).

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Respostas da rota que não são 5xx, sem contar o 503 `APPLE_UNAVAILABLE` | 99,5% [assumption, mesma meta do `runmid-api`] | 30 dias corridos |
| Latência p95 da rota (`auth_apple_duration_ms`) | ≤ 300 ms | por degrau do rollout (7 dias) |

- **R-03:** o teste de carga local não mede o Neon real. O p95 que vale é o do painel em produção, lido no primeiro degrau (Internal). Passou de 300 ms: o painel separa o tempo da busca de chaves (`keys_fetch`) do resto, e a ação é olhar o banco, fora da janela.

## Logs & Tracing

- **Logs:** uma linha por pedido (`event=auth_apple`), campos de observability-design; nada de token, e-mail, `nonce` ou `sub` inteiro. Retenção padrão do bucket `_Default` (30 dias) [assumption: sem bucket próprio].
- **Tracing:** nenhum. Correlação com o app pelo horário e pela versão no Sentry.
- **Painel "Login Apple"** (Cloud Monitoring, JSON versionado): pedidos por `result` (empilhado); p50/p95 de `auth_apple_duration_ms`; taxa de sucesso; conta do SLO de 30 dias; contagem de `keys_fetch` por valor.
