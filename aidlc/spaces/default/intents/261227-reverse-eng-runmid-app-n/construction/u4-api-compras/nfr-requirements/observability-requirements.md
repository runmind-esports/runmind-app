# Requisitos de observabilidade — U4 u4-api-compras

Fontes: `inception/requirements-analysis/requirements.md` (requirements), NFR7 e NFR8; `construction/u4-api-compras/functional-design/rules.md` (rules), BR6.2; `construction/u3-api-apple/nfr-requirements/observability-requirements.md`, para seguir o mesmo formato; o `runmid-api` atual, que usa `zerolog` em JSON para o Cloud Logging.

| ID | Requisito | Como verificar |
|---|---|---|
| NFR8.1 | Cada `/verify` gera uma linha de log JSON, no nível info, com: `event=subscription_verify`, `platform`, `kind`, `product_id`, `environment`, `result` (`ok_active`, `ok_pending`, `ok_expired`, `ok_revoked`, `ok_cached` ou o código de erro), `duration_ms`, `store_ms`, `store_calls` e o id interno da conta. Nada de NFR2.9. | teste que captura o log |
| NFR8.2 | Cada notificação gera uma linha com: `event=store_notification`, `platform`, `notification_type`, `outcome` (`applied`, `ignored_unknown_owner`, `ignored_no_change`, `duplicate` ou o código de erro) e `duration_ms`. | teste que captura o log |
| NFR8.3 | Métricas baseadas em log no Cloud Logging contam os `/verify` por `result` e as notificações por `outcome`. A taxa de sucesso do `/verify`, `ok_*` sobre o total menos `INVALID_INPUT`, é lida em cada degrau do rollout junto com os números de NFR7. | métricas criadas e visíveis no console |
| NFR8.4 | Alertas por e-mail ao mantenedor quando: os 5xx do `/verify` passam de 5% em 15 min; há mais de 10 `STORE_UNAVAILABLE` em 15 min; há mais de 5 respostas 5xx nos webhooks em 1 h; ou nenhuma notificação chega em 72 h depois do lançamento, com assinaturas de loja ativas [assumption]. | alertas criados e testados uma vez |
| NFR8.5 | Os erros 500 registram a causa técnica no nível error (erro do banco, da loja ou da conferência de assinatura), sem dado pessoal. | teste |
| NFR8.6 | Cada recusa de assinatura (JWS da Apple ou token do Pub/Sub inválidos) registra, no nível warn, só o motivo (`bad_chain`, `bad_aud`, `bad_bundle` etc.). Um pico delas é sinal de ataque ou de configuração errada. | teste |
| NFR8.7 | Não há tracing distribuído: o `runmid-api` não tem hoje, e cada fluxo é de um serviço só. | — |
