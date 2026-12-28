# Desenho de confiabilidade — U4 u4-api-compras

Fontes: `construction/u4-api-compras/nfr-requirements/reliability-requirements.md` (reliability-requirements), `observability-requirements.md` (observability-requirements) e `reviews/review-01.md` (R-02, R-04); `construction/u4-api-compras/functional-design/rules.md`, BR1.3, BR2.3, BR2.4, BR3.2, BR4.1 e BR5.2 a BR5.5; `inception/contract-design/contract-summary.md` (contract-summary), contratos 2 e 3 (o app repete o verify até 3 vezes); `project.md` (Forbidden); `security-design.md` e `performance-design.md` desta etapa. Código conferido no `runmid-api` em 27/dez/2026: `GetActiveByUserID` (sem filtro de fonte; `active` e `canceled` não vencidos), `.github/workflows/ci.yml` (deploy a cada push em `main`), `go test -race` no CI.

> Os IDs NFR7.x e NFR8.x desta unidade têm significado local da U4 (janela de deploy e logs). Eles não são o NFR7 (critério de rollout) nem o NFR8 (Sentry) do inception (R-04).

## Classificação de falhas das lojas

| Resposta da loja | Classe | `/verify` | Webhook |
|---|---|---|---|
| 200 válido | ok | segue | segue |
| 404 (transação ou token não existe), dados de outro app/produto | recusa | 422 `INVALID_RECEIPT` | 200, `outcome=ignored_unknown_owner` |
| 401/403 da loja (credencial nossa) | falha transitória | 503, `error_kind=store_auth` | 503 |
| 429, 5xx, erro de rede, 10 s | falha transitória | resultado guardado da mesma conta (200 `ok_cached`) ou 503 | 503 |

- **Sem repetição dentro do servidor:** quem repete é o app (até 3 vezes no verify, contrato 2) e as lojas (webhooks). Repetir dentro do pedido somaria até 20 s a mais e passaria do prazo de 22 s.
- **Sem circuit breaker:** com poucas chamadas por minuto, a loja fora do ar custa no máximo 10 s por pedido, e o alerta de 503 avisa. Revisão se o volume crescer.

## `/verify` (NFR4.1 a NFR4.5)

| Caso | Desenho |
|---|---|
| Loja fora do ar (NFR4.1) | nada é gravado; com linha guardada da mesma conta para o `transactionId`, 200 com o status recalculado da `Subscription` (`ok_cached`); senão 503 |
| Sem gravação pela metade (NFR4.2) | `StoreTransaction` e `Subscription` na mesma transação `BeginTx`, depois da trava (security-design.md). Qualquer erro faz `Rollback` e responde 500 |
| Acknowledge antes do banco (NFR4.3) | ordem: `subscriptionsv2.get` → conferências → `acknowledge` (só se `acknowledgementState` não for `ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED`) → transação. Se o banco falha, o próximo pedido vê a compra já reconhecida e pula o acknowledge |
| Pedidos simultâneos (NFR4.4) | índice único para a mesma transação; trava por chave para transações diferentes |
| Banco lento (NFR4.5) | `context.WithTimeout` de 5 s por consulta, dentro do prazo do pedido; estourou: 500 no `/verify`, 5xx nos webhooks |

## Webhooks (NFR4.6 a NFR4.9)

```
1. autenticidade (BR5.1)                       falhou -> 400 Apple / 401 Google
2. INSERT INTO store_notifications ... ON CONFLICT (platform, notification_id) DO NOTHING
   já existe com processed_at   -> 200 'duplicate'
   já existe sem processed_at   -> processa de novo (falhou antes)
3. consulta à loja (BR5.3)                     falhou -> 503, sem processed_at
4. transação com a trava da chave: StoreTransaction + Subscription (BR4.1)
5. UPDATE store_notifications SET outcome, processed_at = NOW()   (dentro da mesma transação)
6. 200
```

- **Uma vez só (NFR4.6):** o `processed_at` é gravado na mesma transação do efeito. Ou os dois ficam, ou nenhum.
- **Duas entregas ao mesmo tempo da mesma notificação:** as duas consultam a loja; a trava da chave faz uma esperar a outra, e as duas gravam o mesmo estado da loja. O resultado é igual; só o `outcome` da segunda fica `ignored_no_change`.
- **Ordem não importa (NFR4.7):** o estado gravado é o da loja na hora da consulta, nunca o da notificação.
- **Reenvio (NFR4.8):**
  - **Pub/Sub:** assinatura push com prazo de confirmação de 60 s, política de repetição exponencial (mínimo 10 s, máximo 600 s) e retenção de 7 dias. Sem fila de mensagens mortas na v1: uma mensagem que falha 7 dias seguidos se perde, e o alerta de 5xx avisa muito antes.
  - **Apple:** responde não 2xx e a Apple reenvia sozinha, em intervalos de horas, por alguns dias [assumption: política de reenvio da App Store Server Notifications V2].
- **Notificação perdida de vez (NFR4.9):** risco aceito. O caminho de volta é "Restaurar compras" na U12, que consulta a loja de novo.

## Quando sai e como volta (NFR7.1 a NFR7.3)

- **Antes da janela:** a U4 vai para produção antes do primeiro degrau. Junto com ela, ficam prontos antes da janela, e não mudam durante ela: a URL de notificações V2 na App Store Connect (produção e sandbox), o tópico e a assinatura push do Pub/Sub, a ligação do tópico no Play Console e os segredos com versão fixa.
- **Congelamento:** o CI do `runmid-api` faz deploy a cada push em `main`. Na janela, nenhum push em `main`; trabalho novo espera num branch.
- **Volta atrás (NFR7.2):** troca de revisão no Cloud Run. As tabelas novas ficam; o código antigo as ignora. O `GetActiveByUserID` antigo já conta como pagas as linhas `active` e `canceled` não vencidas de qualquer fonte, então quem comprou na loja continua `pro` mesmo na revisão antiga. Na revisão antiga, as notificações das lojas caem em rota inexistente (404) e as lojas reenviam.
- **Stripe intacto (NFR7.3):** nenhuma linha de `HandleWebhook`, `CreateCheckout` ou `CreatePortal` muda. `go test ./internal/subscription/...` roda antes de cada deploy, junto com os testes novos.

## Disponibilidade (NFR7.4)

- **SLO:** 99,5% das respostas do `/verify` e dos webhooks não são 5xx em 30 dias, **sem contar o 503 `STORE_UNAVAILABLE`** [assumption, a mesma meta do `runmid-api`].
- **Alerta com a mesma regra:** o alerta de 5xx do `/verify` exclui `STORE_UNAVAILABLE`, que tem alerta próprio (observability-design.md).
- **Webhooks:** o SLO segue a mesma regra, mas o alerta dos webhooks conta todo 5xx, inclusive o 503 da loja (mais de 5 em 1 h, NFR8.4). Ele não mede o SLO: avisa que notificações estão voltando para reenvio e o tier pode atrasar.
