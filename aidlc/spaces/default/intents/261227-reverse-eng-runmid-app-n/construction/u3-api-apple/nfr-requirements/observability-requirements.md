# Requisitos de observabilidade — U3 u3-api-apple

Fontes: `requirements.md` (NFR7 e NFR8, com o sucesso de login como número do rollout), `functional-spec.md` (BR3.3) e o `runmid-api` atual, que usa `zerolog` em JSON para o Cloud Logging.

| ID | Requisito | Como verificar |
|---|---|---|
| NFR8.1 | Cada pedido gera uma linha de log JSON, no nível info, com: `event=auth_apple`, `result` (`ok_existing`, `ok_linked`, `ok_created` ou o código de erro), `duration_ms`, `keys_fetch` (`hit`, `refreshed` ou `failed`) e `sub_hash` (8 caracteres, NFR2.5). | teste que captura o log |
| NFR8.2 | Uma métrica baseada em log no Cloud Logging conta os pedidos por `result`. A taxa de sucesso do login Apple, `ok_*` sobre o total menos `INVALID_INPUT`, é um dos números lidos em cada degrau do rollout (NFR7). | métrica criada e visível no console |
| NFR8.3 | Alerta por e-mail ao mantenedor quando os 5xx da rota passam de 5% em 15 min, ou quando houver mais de 10 `APPLE_UNAVAILABLE` em 15 min. | alerta criado e testado uma vez |
| NFR8.4 | Os erros 500 registram a causa técnica no nível error (tipo do erro do banco ou da geração de token), sem dado pessoal. | teste |
| NFR8.5 | Não há tracing distribuído: o `runmid-api` não tem hoje e o fluxo é de um serviço só. | — |
