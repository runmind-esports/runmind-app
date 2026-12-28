# Especificação funcional — U4 u4-api-compras

Fontes:
- `inception/units-generation/unit-of-work.md` (seção U4) e `unit-of-work-story-map.md`: a U4 entrega a parte de servidor da **US9.1** (`inception/user-stories/stories.md`), os critérios AC9.1.1, AC9.1.2 e AC9.1.4;
- `inception/contract-design/contract-summary.md`: contratos 2 e 3;
- `inception/domain-design/components.md`: bloco Subscription;
- `inception/requirements-analysis/requirements.md`: FR9.1 a FR9.4, C-T1 e C-T3;
- `entities.md` e `rules.md` desta etapa;
- respostas Q1 e Q2 de `functional-design-questions.md`.

## O que a unidade entrega

A segunda exceção de backend (C-T1, FR9.2), com três partes:
- a validação de compras e restaurações das lojas em `POST /api/v1/subscriptions/verify`;
- o recebimento das notificações da App Store e do Google Play;
- a atualização do tier lido em `GET /api/v1/subscriptions/user/me/tier`, que não muda de formato.

O Stripe da web continua como está. A U4 acrescenta duas fontes de assinatura, sem mexer na existente.

**Mudança no contrato 2:** a resposta da Q2 pede um motivo próprio para "assinatura de outra conta". O enum de erros do contrato 2 ganha `PURCHASE_OWNED_BY_OTHER_ACCOUNT` (422). É uma adição que não quebra nada. A U12 mostra o motivo e não repete a chamada, como já faz com os outros 422.

## Fluxo 1 — Validar compra ou restauração

1. O app (U12) chama `/verify` com a sessão e `{platform, kind, productId, transactionId, purchaseToken?}`.
2. **Pedido.** O servidor confere o pedido (BR1.1) e o catálogo (BR1.2).
3. **Loja.** O servidor consulta a loja, sempre, mesmo numa transação repetida: no iOS a App Store Server API (BR2.1), no Android a Play Developer API, com o acknowledge da compra (BR2.2, BR2.3). A identidade da transação é a que a loja devolve; no Android, o `transactionId` enviado precisa ser um `orderId` daquele `purchaseToken`.
   - Loja fora do ar ou 10 s sem resposta: devolve o resultado já guardado, quando existe e é da mesma conta; se não existe, responde 503 (BR1.3, BR2.4).
4. **Status.** O estado da loja vira `active`, `expired`, `revoked` ou `pending` (BR2.5).
5. **Dono.** Se a assinatura da loja está em vigor e tem outra conta dona, responde 422 `PURCHASE_OWNED_BY_OTHER_ACCOUNT` e nada muda (BR3.1). A posse acaba quando a assinatura vence ou é revogada, ou quando a conta dona é excluída (BR3.3). Sem dono válido, esta conta vira a dona (BR3.2).
6. **Repetição.** Uma transação repetida atualiza a mesma `StoreTransaction`, sem criar outra (BR1.3).
7. **Assinatura.** O servidor grava ou atualiza a `StoreTransaction` e a `Subscription` da loja. Um estado vencido ou revogado de outra chave nunca rebaixa uma assinatura ativa (BR4.1).
8. **Resposta.** O servidor responde 200 `{transactionId, tier, status, expiresAt}`, com o tier lido como em `/user/me/tier` (BR4.2). Numa restauração sem nada válido, também é 200 (BR4.3).
9. **No app.** A U12 só conclui a compra na loja depois do 200 (contrato 2).

## Fluxo 2 — Notificação da loja

1. A loja chama `/webhook/apple` ou `/webhook/google`.
2. O servidor confere a autenticidade (BR5.1) e registra a `StoreNotification`. Uma notificação já processada devolve 200 sem efeito (BR5.2).
3. O servidor consulta a loja e aplica o estado atual à conta dona (BR5.3). Sem dono no RunMind, a notificação é registrada como ignorada e recebe 200 (BR5.4).
4. Marca `processed_at` e responde 200. Uma falha no meio responde 5xx, e a loja reenvia (BR5.5).

## Máquinas de estados

### Subscription de loja (`source` = `app_store` ou `google_play`)

```mermaid
stateDiagram-v2
  [*] --> active: verify aprovado (BR4.1)
  active --> active: renovação (BR5.3)
  active --> canceled: renovação automática desligada (BR5.3)
  canceled --> active: renovação religada (BR5.3)
  active --> billing_issue: cobrança falhou sem carência (BR2.5)
  billing_issue --> active: cobrança recuperada (BR5.3)
  active --> expired: venceu (BR2.5)
  canceled --> expired: venceu (BR2.5)
  billing_issue --> expired: venceu (BR2.5)
  active --> revoked: reembolso ou revogação (BR2.5)
  canceled --> revoked: reembolso ou revogação (BR2.5)
  expired --> active: nova compra ou renovação (BR4.1)
```
<!-- Text fallback: uma assinatura de loja nasce active; renova em active; vai a canceled quando a renovação é desligada e continua paga até vencer; vai a billing_issue quando a cobrança falha; vai a expired quando vence; vai a revoked em reembolso. Só active e canceled (não vencida) contam como pagas. -->

Contam como pagas: `active` e `canceled` antes de `expires_at`. `billing_issue`, `expired` e `revoked` dão o plano grátis (BR4.2).

### StoreTransaction

`pending` → `active` quando a loja confirma o pagamento (nova validação ou notificação) → `expired` ou `revoked`. Uma transação `pending` não muda o tier.

## Erros e casos de borda

| Caso | Resposta | Regra |
|---|---|---|
| Sem sessão | 401 (o NetworkCore renova e repete uma vez) | BR1.1 |
| Campo faltando, enum inválido, Android sem `purchaseToken` | 400 INVALID_INPUT | BR1.1 |
| Produto fora do catálogo | 422 PRODUCT_UNKNOWN | BR1.2 |
| Transação inexistente, de outro app ou de outro produto | 422 INVALID_RECEIPT | BR2.1, BR2.2 |
| Loja fora do ar, 10 s sem resposta ou acknowledge falhou | 503 STORE_UNAVAILABLE (o app repete até 3 vezes) | BR2.3, BR2.4 |
| Mesma transação enviada de novo | 200 com o estado atual da loja, sem linha nova | BR1.3 |
| `pending` enviada de novo depois de aprovada na loja | 200 com `active`; o tier sobe | BR1.3, BR4.1 |
| Android com `transactionId` que não é desse `purchaseToken` | 422 INVALID_RECEIPT | BR2.2 |
| Assinatura em vigor ligada a outra conta (compra ou restauração) | 422 PURCHASE_OWNED_BY_OTHER_ACCOUNT | BR3.1 |
| Assinatura de outra conta já vencida, ou conta dona excluída, e reassinada | passa para a conta do pedido | BR3.3 |
| Restore com várias transações, uma ativa e outras vencidas | a linha fica com a ativa de maior vencimento | BR4.1 |
| Notificação de vencimento de uma chave antiga | não rebaixa a assinatura ativa de outra chave | BR4.1 |
| Troca de plano no Android (token novo com `linkedPurchaseToken`) | o token novo herda o dono | BR3.1, BR5.3 |
| Mesmo tier pelo Stripe e pela loja | o Stripe vem primeiro, mantendo o `CustomerID` | BR4.2 |
| Linha antiga do RevenueCat | não conta como paga | BR4.2 |
| Dois pedidos simultâneos da mesma compra | um grava; o outro relê | BR3.2 |
| Restaurar só com assinaturas vencidas | 200 com `status: expired` | BR4.3 |
| Compra pendente (Ask to Buy, pagamento pendente) | 200 com `status: pending`, tier igual | BR2.5, BR4.1 |
| Conta paga pelo Stripe que compra na loja | duas linhas; o tier mostra o melhor | BR4.2 |
| Notificação forjada | 400 (Apple) ou 401 (Google) | BR5.1 |
| Notificação repetida | 200 sem efeito | BR5.2 |
| Notificação de assinatura que nenhuma conta validou | 200, registrada como ignorada | BR5.4 |

## Visões derivadas

### Entidades (derivado de `entities.md`)

```mermaid
erDiagram
  User ||--o{ Subscription : "uma por fonte"
  User ||--o{ StoreTransaction : "dono"
  Subscription ||--o{ StoreTransaction : "external_id = ownership_key"
  StoreNotification }o--o| StoreTransaction : "ownership_key"
  Subscription {
    string source "stripe, app_store, google_play"
    string status
    string tier
    string external_id
  }
  StoreTransaction {
    string platform
    string store_transaction_id "unico por plataforma"
    string ownership_key
    string user_id
    string status
  }
  StoreNotification {
    string platform
    string notification_id "unico por plataforma"
    string outcome
  }
```
<!-- Text fallback: uma conta tem no máximo uma Subscription por fonte e várias StoreTransaction; a Subscription de loja se liga às transações pela ownership_key; cada notificação aponta para no máximo uma assinatura pela ownership_key. -->

### Regras (derivado de `rules.md`)

- **Pedido:** BR1.1 a BR1.3.
- **Loja:** BR2.1 a BR2.5.
- **Dono:** BR3.1 a BR3.3.
- **Tier:** BR4.1 a BR4.3.
- **Notificações:** BR5.1 a BR5.5.
- **Segurança:** BR6.1 e BR6.2.

## Fora do escopo da U4

- A tela de planos, a fila de compras, o "Restaurar compras", "Gerenciar assinatura" e o código promocional: ficam com a U12.
- O checkout e o portal do Stripe, que continuam na web.
- O Stripe em si, que não muda.
