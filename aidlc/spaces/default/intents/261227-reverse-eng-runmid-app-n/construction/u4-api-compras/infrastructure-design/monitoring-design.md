# Monitoramento — U4 u4-api-compras

Fontes: `construction/u4-api-compras/nfr-design/observability-design.md` (observability-design), `reliability-design.md` (reliability-design), `security-design.md` (security-design), `performance-design.md` (performance-design), `scalability-design.md` (scalability-design) e `logical-components.md` (logical-components); `construction/u4-api-compras/functional-design/functional-spec.md` (functional-spec); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 2 e 3; `construction/u3-api-apple/infrastructure-design/monitoring-design.md` (mesmo formato).

> NFR8.x aqui é local da U4 (logs e alertas do servidor), não o NFR8 (Sentry) do inception.

Filtro base: `resource.type="cloud_run_revision" AND resource.labels.service_name="runmid-api"`.

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---|---|
| `subscription_verify_requests` (`result`, `status`, `platform`) | métrica de log, `event=subscription_verify` | base dos alertas | resultado de cada validação |
| `subscription_verify_server_ms` (distribuição de `server_ms`) | métrica de log | p95 ≤ 300 ms | parte do servidor, sem o tempo da loja |
| `store_notifications` (`outcome`, `status`, `platform`) | métrica de log, `event=store_notification` | base dos alertas | notificações aplicadas, duplicadas, com erro |
| `store_signature_rejected` (`platform`, `reason`) | métrica de log, `event=store_signature_rejected` | > 50 em 15 min | ataque ou configuração errada |
| Mensagens não confirmadas da assinatura `play-rtdn-push` | métrica nativa `pubsub.googleapis.com/subscription/num_undelivered_messages` e `oldest_unacked_message_age` | idade > 1 h | Play mandando e o webhook recusando |
| Sucesso do `/verify` | painel: `ok_*` ÷ (total − `INVALID_INPUT` − `PAYLOAD_TOO_LARGE`) | lido em cada degrau | número do rollout de compras |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| 5xx do `/verify` | 5xx sem `STORE_UNAVAILABLE` ÷ total > 5% em 15 min, com total ≥ 20 | alta | e-mail "mantenedor" |
| Loja indisponível | `result="STORE_UNAVAILABLE"` > 10 em 15 min | média | e-mail "mantenedor" |
| 5xx nos webhooks | `store_notifications{status=~"5.."}` > 5 em 1 h | alta | e-mail "mantenedor" |
| Fila do Play parada | `oldest_unacked_message_age` > 3600 s por 10 min | alta | e-mail "mantenedor" |
| Nenhuma notificação | ausência de `store_notifications` por 24 h (a alternativa já prevista no NFR Design, porque a condição de ausência do Cloud Monitoring não chega a 72 h [assumption: limite de 1 dia, conferir ao criar]), ligada só quando houver ao menos 50 assinantes de loja | baixa | e-mail "mantenedor" |
| Abuso do `/verify` | `subscription_verify_requests` > 200 em 15 min | média | e-mail "mantenedor" |
| Assinaturas recusadas | `store_signature_rejected` > 50 em 15 min | média | e-mail "mantenedor" |

- **Teste dos alertas, antes da janela, em produção:** "enviar notificação de teste" do canal; 51 pedidos com assinatura inválida no `/webhook/apple` (400, nada gravado) para o alerta de recusa; notificação de teste do Play Console e "Request a Test Notification" da Apple para ver `store_notifications` subir. Resultado no plano de lançamento.
- **Ação na janela:** sem deploy (`project.md`). Credencial vazada ou revogada → `STORE_UNAVAILABLE`; o mantenedor decide pausar o rollout para o deploy ou esperar (security-design). Quem já é assinante mantém o tier.

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Respostas do `/verify` e dos webhooks que não são 5xx, sem contar `STORE_UNAVAILABLE` | 99,5% [assumption, mesma meta do `runmid-api`] | 30 dias corridos |
| p95 de `subscription_verify_server_ms` | ≤ 300 ms | por degrau do rollout |
| Idade da mensagem mais antiga não confirmada | < 1 h | contínuo |

## Logs & Tracing

- **Logs:** três eventos (`subscription_verify`, `store_notification`, `store_signature_rejected`) com os campos de observability-design; nunca `purchaseToken`, `signedPayload`, JWS, token OIDC ou chave. Bucket `_Default`, 30 dias.
- **Tracing:** nenhum; correlação entre `/verify` e notificação pelo `owner_hash`.
- **Painel "Compras nas lojas":** validações por `result` e plataforma; p95 de `server_ms`; notificações por `outcome`; recusas por `reason`; mensagens não confirmadas do Pub/Sub; conta do SLO de 30 dias.
- **Checklist de um mês:** contagem de linhas de `store_transactions` e `store_notifications` (NFR9.14) e cota usada da Play Developer API (NFR9.16).
