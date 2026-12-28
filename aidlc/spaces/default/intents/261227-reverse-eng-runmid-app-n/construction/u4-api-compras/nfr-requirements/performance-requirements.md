# Requisitos de desempenho — U4 u4-api-compras

Fontes: `inception/requirements-analysis/requirements.md` (requirements), NFR9; `construction/u4-api-compras/functional-design/functional-spec.md` (functional-spec), Fluxos 1 e 2; `rules.md` (rules), BR1.3, BR2.1 a BR2.4 e BR5.3; `inception/contract-design/contract-summary.md` (contract-summary), contrato 2 (30 s no app e até 3 tentativas) e contrato 3; o `runmid-api` atual (`internal/subscription/adapters/postgres_repo.go`), conferido em 27/dez/2026.

O NFR9 do inception fala do app. No servidor, o que pesa é o tempo da validação, que o corredor espera na tela de planos (U12) depois de pagar, e o tempo de resposta às notificações, que define se a loja reenvia.

O tempo das lojas não é nosso. Por isso as metas separam a parte do servidor da parte da loja.

| ID | Requisito | Como verificar |
|---|---|---|
| NFR9.1 | **Parte do servidor.** Sem contar o tempo das chamadas à loja, o `/verify` tem p95 ≤ 300 ms, medido do pedido à resposta, com o banco Neon atual. | log de NFR8.1 (`duration_ms` menos `store_ms`) no Cloud Logging, na primeira semana |
| NFR9.2 | **Limite por chamada à loja.** Cada chamada à App Store Server API ou à Play Developer API tem limite de 10 s (BR2.4). Um pedido faz no máximo 2 chamadas à loja: no iOS, a busca e a tentativa no outro ambiente (BR2.1); no Android, a busca e o acknowledge (BR2.3). | teste com servidor de loja falso que conta as chamadas |
| NFR9.3 | **Prazo total do pedido.** O `/verify` responde em até 22 s no pior caso (2 × 10 s + banco), abaixo dos 30 s do app (contrato 2). Ao passar do prazo, responde 503 `STORE_UNAVAILABLE` ou o resultado guardado (BR1.3). | teste com o servidor falso atrasando 10 s em cada chamada |
| NFR9.4 | **Tempo total esperado.** Com as lojas respondendo normalmente, o `/verify` tem p95 ≤ 3 s [assumption]. | log de NFR8.1, na primeira semana |
| NFR9.5 | **Credencial das lojas em memória.** O JWT ES256 da App Store Server API é assinado uma vez e reaproveitado até 5 min antes de vencer (validade de no máximo 60 min). O token OAuth da Play Developer API é reaproveitado pelo `TokenSource` até vencer. | teste com 20 pedidos seguidos → 1 assinatura de JWT e 1 busca de token |
| NFR9.6 | **Chaves do Google para o webhook.** As chaves públicas que conferem o token OIDC do Pub/Sub ficam em memória por até 24 h, com uma busca por vez (`singleflight`) e limite de 5 s, como as chaves da Apple na U3. | teste com 20 pedidos simultâneos → 1 busca |
| NFR9.7 | **Resposta às notificações.** Os dois webhooks respondem em até 15 s no pior caso (1 consulta à loja de 10 s, mais o banco). A assinatura push do Pub/Sub usa prazo de confirmação de 60 s, para não reenviar uma notificação que ainda está sendo processada. | teste com o servidor falso atrasando 10 s; configuração da assinatura push revisada |
| NFR9.8 | **Banco.** Cada consulta usa um índice: único em `(platform, store_transaction_id)`, índice em `(platform, ownership_key)` e único em `(platform, notification_id)`. O `/user/me/tier` continua com uma consulta só, sobre o índice `idx_subscriptions_user_id`, que já existe. | `EXPLAIN` das consultas numa cópia do banco; revisão do código |

## O que não se aplica à U4

- **Abertura a frio e listas com 500 itens (NFR9):** são do app.
- **Carga e escala:** ficam em `scalability-requirements.md`.
