# Regras de negócio — U4 u4-api-compras

Fontes:
- contratos 2 e 3 de `inception/contract-design/contract-summary.md`;
- seção U4 de `inception/units-generation/unit-of-work.md`;
- FR9.1 a FR9.4, NFR2, C-T1 e C-T3 de `inception/requirements-analysis/requirements.md`;
- respostas Q1 e Q2 de `functional-design-questions.md`.

```yaml
rules:
  # 1 — Pedido de validação
  - id: BR1.1
    statement: O pedido de validação precisa estar completo e vir de uma sessão válida.
    category: validation
    applies_to: VerifyRequest
    trigger: POST /api/v1/subscriptions/verify
    logic: >
      SE não houver JWT válido ENTÃO 401. SE faltar platform, kind, productId ou transactionId, OU um
      valor estiver fora dos enums, OU platform = android sem purchaseToken ENTÃO recusa.
    violation: 400 INVALID_INPUT
    source: FR9.2 (contrato 2)
  - id: BR1.2
    statement: Só produtos do catálogo configurado são aceitos.
    category: validation
    applies_to: StoreProductCatalog
    trigger: depois de BR1.1
    logic: SE productId não estiver no catálogo (pro_monthly, pro_semestral, pro_yearly) ENTÃO recusa sem chamar a loja.
    violation: 422 PRODUCT_UNKNOWN
    source: FR9.1, Q1 (A)
  - id: BR1.3
    statement: Uma transação repetida nunca duplica nada, e o estado devolvido é o atual da loja.
    category: constraint
    applies_to: StoreTransaction
    trigger: depois de BR1.2
    logic: >
      A identidade da transação é a que a loja informa (BR2.1, BR2.2), nunca só o valor enviado pelo
      app. SE já existe StoreTransaction com essa (platform, store_transaction_id) ENTÃO a validação
      consulta a loja de novo, atualiza o status e o expires_at dessa mesma linha (sem criar outra) e
      aplica BR3.1 e BR4.1 como num primeiro pedido. SE a loja não responder ENTÃO devolve o resultado
      guardado com 200, quando a linha é da mesma conta; sem linha guardada, aplica BR2.4.
    violation: —
    source: FR9.2, FR9.3 (contrato 2)

  # 2 — Consulta à loja
  - id: BR2.1
    statement: No iOS a transação é conferida na App Store Server API.
    category: validation
    applies_to: VerifyRequest
    trigger: platform = ios
    logic: >
      Busca a transação pelo transactionId na App Store Server API (sandbox ou produção, conforme o
      ambiente do serviço, tentando o outro ambiente uma vez quando a loja diz que a transação não
      existe ali). Confere a assinatura JWS da resposta com a cadeia de certificados da Apple. SE a
      transação não existir, OU bundleId não for o do app, OU productId não for o do pedido ENTÃO recusa.
    violation: 422 INVALID_RECEIPT
    source: FR9.2 (contrato 2)
  - id: BR2.2
    statement: No Android a compra é conferida na Google Play Developer API.
    category: validation
    applies_to: VerifyRequest
    trigger: platform = android
    logic: >
      Busca a assinatura pelo purchaseToken (purchases.subscriptionsv2). SE o packageName não for
      com.br.runmind.app, OU o produto não for o do pedido, OU o token não existir, OU o transactionId
      enviado não for um orderId daquela assinatura (latestOrderId ou um dos pedidos das linhas)
      ENTÃO recusa. A store_transaction_id gravada é o orderId que a loja devolveu.
    violation: 422 INVALID_RECEIPT
    source: FR9.2 (contrato 2)
  - id: BR2.3
    statement: No Android a compra válida é reconhecida junto ao Google.
    category: policy
    applies_to: VerifyRequest
    trigger: BR2.2 aprovado e a compra ainda não reconhecida
    logic: ENTÃO chama acknowledge na Play Developer API antes de responder 200; sem isso o Google reembolsa em 3 dias.
    violation: SE o acknowledge falhar ENTÃO 503 STORE_UNAVAILABLE e nada é gravado
    source: FR9.2
  - id: BR2.4
    statement: Loja fora do ar não muda nada e pode ser repetida.
    category: policy
    applies_to: VerifyRequest
    trigger: BR2.1 a BR2.3
    logic: SE a loja não responder em 10 s, responder 5xx ou a rede falhar ENTÃO não grava nada.
    violation: 503 STORE_UNAVAILABLE
    source: contrato 2
  - id: BR2.5
    statement: O estado da loja vira um status do RunMind.
    category: calculation
    applies_to: StoreTransaction.status
    trigger: BR2.1 ou BR2.2 aprovado
    logic: >
      Em vigor (inclusive período de carência) → active. Vencida → expired. Reembolsada ou revogada → revoked.
      Compra aguardando pagamento ou aprovação (Ask to Buy, pagamento pendente no Play) → pending.
      Em nova tentativa de cobrança sem carência → billing_issue na Subscription e expired na resposta.
    violation: —
    source: contrato 2

  # 3 — Dono da assinatura
  - id: BR3.1
    statement: Uma assinatura da loja em vigor pertence a uma conta só; outra conta é recusada.
    category: authorization
    applies_to: StoreTransaction.ownership_key
    trigger: depois de BR2.x
    logic: >
      SE já existe StoreTransaction com a mesma (platform, ownership_key), de outro user_id, E a posse
      ainda vale (BR3.3) ENTÃO recusa, tanto em purchase quanto em restore, e a assinatura fica na
      conta original. No Android, um linkedPurchaseToken herda o dono do token ligado.
    violation: 422 PURCHASE_OWNED_BY_OTHER_ACCOUNT (novo código, acrescentado ao enum do contrato 2)
    source: Q2 (B)
  - id: BR3.3
    statement: A posse acaba quando a assinatura deixa de valer ou a conta dona deixa de existir.
    category: policy
    applies_to: StoreTransaction.ownership_key
    trigger: BR3.1
    logic: >
      A posse de uma ownership_key vale enquanto o estado atual da loja para ela (consultado em BR2.x
      neste mesmo pedido) for active, canceled antes do vencimento, billing_issue ou pending, E a conta
      dona existir. SE o estado atual for expired ou revoked, OU a conta dona tiver sido excluída
      (U13) ENTÃO a posse passa para a conta do pedido, que se torna a dona; a Subscription de loja da
      conta anterior não muda (já está vencida ou revogada). Na Apple, uma reassinatura depois do
      vencimento reaproveita o originalTransactionId e cai neste caso.
    violation: —
    source: Q2 (B); "quem tem a assinatura na loja é quem paga"
  - id: BR3.2
    statement: O primeiro pedido válido define o dono.
    category: policy
    applies_to: StoreTransaction
    trigger: BR3.1 não recusou
    logic: >
      ENTÃO grava StoreTransaction com o user_id da sessão. Com dois pedidos simultâneos, o índice
      único decide: o perdedor relê e segue BR1.3 ou BR3.1.
    violation: —
    source: Q2 (B), contrato 2

  # 4 — Tier
  - id: BR4.1
    statement: Uma validação aprovada atualiza a assinatura da conta naquela loja.
    category: policy
    applies_to: Subscription
    trigger: BR3.2
    logic: >
      A Subscription da loja (user_id, source = app_store ou google_play) guarda a melhor assinatura
      daquela loja para a conta. SE status = active ENTÃO grava tier e interval do catálogo,
      external_id = ownership_key, expires_at e status active, desde que a linha atual esteja vazia,
      seja da mesma ownership_key, ou não esteja paga (BR4.2), ou vença antes do novo expires_at.
      SE status = pending ENTÃO não muda nada. SE status = expired ou revoked ENTÃO grava esse status
      SÓ quando external_id da linha for a mesma ownership_key; um estado ruim de outra chave nunca
      rebaixa a linha. Num restore com várias transações, cada uma passa por esta regra, e a linha
      fica com a ativa de maior expires_at.
    violation: —
    source: FR9.2, FR9.3
  - id: BR4.2
    statement: O tier continua vindo só de /user/me/tier, que já escolhe a melhor assinatura ativa.
    category: policy
    applies_to: UserTier
    trigger: GET /api/v1/subscriptions/user/me/tier
    logic: >
      Sem mudança de formato. A consulta atual (status active ou canceled e não vencida, melhor tier
      primeiro) passa a considerar também as linhas das lojas. revoked e billing_issue nunca contam
      como pago. Com o mesmo tier em mais de uma fonte, o desempate é: stripe primeiro (preserva o
      CustomerID que a web usa no portal), depois o maior expires_at. Linhas antigas do RevenueCat
      (source fora de stripe, app_store e google_play) não contam como pagas.
    violation: —
    source: FR9.3
  - id: BR4.3
    statement: Restaurar com nada válido não é erro.
    category: policy
    applies_to: VerifyRequest kind = restore
    trigger: BR2.x
    logic: SE a transação restaurada está expired ou revoked ENTÃO 200 com esse status e o tier atual; o app conta como "nenhuma assinatura".
    violation: —
    source: FR9.4 (contrato 2)

  # 5 — Notificações das lojas
  - id: BR5.1
    statement: Só são aceitas notificações autênticas.
    category: authorization
    applies_to: StoreNotification
    trigger: POST /webhook/apple ou /webhook/google
    logic: >
      Apple: confere a assinatura do signedPayload e a cadeia até o certificado raiz da Apple, e o bundleId.
      Google: confere o token OIDC do push (audiência configurada e conta de serviço do Pub/Sub) e o packageName.
    violation: "Apple: 400; Google: 401. Nada muda."
    source: contrato 3
  - id: BR5.2
    statement: Cada notificação é processada uma vez.
    category: constraint
    applies_to: StoreNotification
    trigger: depois de BR5.1
    logic: >
      SE já existe StoreNotification com (platform, notification_id) e processed_at preenchido ENTÃO 200
      sem efeito. SE existe sem processed_at ENTÃO processa de novo (a anterior falhou no meio).
    violation: —
    source: contrato 3
  - id: BR5.3
    statement: Antes de mudar o tier, o servidor consulta a loja.
    category: policy
    applies_to: Subscription
    trigger: depois de BR5.2
    logic: >
      Busca o estado atual da assinatura (BR2.1 ou BR2.2), atualiza status e expires_at da
      StoreTransaction mais recente dessa ownership_key e aplica BR2.5 e BR4.1 à conta dona.
      No Android, quando a notificação traz um token com linkedPurchaseToken (troca de plano), o
      token novo herda o dono do token ligado e passa a ser a ownership_key da Subscription.
      Desligar a renovação automática → canceled (continua paga até expires_at).
      Renovação → active com o novo expires_at.
    violation: SE a loja falhar ENTÃO 503, e a loja reenvia
    source: contrato 3
  - id: BR5.4
    statement: Notificação de assinatura sem dono no RunMind é registrada e ignorada.
    category: policy
    applies_to: StoreNotification
    trigger: BR5.3 sem StoreTransaction para a ownership_key
    logic: ENTÃO outcome = ignored_unknown_owner e 200; quando o app validar essa compra depois, BR4.1 aplica o estado atual.
    violation: —
    source: contrato 3
  - id: BR5.5
    statement: Falha no meio do processamento devolve 5xx.
    category: policy
    applies_to: StoreNotification
    trigger: erro de banco ou de loja em BR5.3
    logic: ENTÃO não marca processed_at e responde 5xx, para a loja reenviar.
    violation: 500 ou 503
    source: contrato 3

  # 6 — Segurança e operação
  - id: BR6.1
    statement: Credenciais das lojas ficam no Secret Manager do Google Cloud.
    category: constraint
    applies_to: configuração do runmid-api
    trigger: arranque do serviço
    logic: A chave da App Store Server API e a conta de serviço do Play vêm do Secret Manager; nunca do código ou do repositório.
    violation: o serviço não sobe sem elas
    source: C-T3
  - id: BR6.2
    statement: Logs sem dados de compra sensíveis.
    category: constraint
    applies_to: logs do runmid-api
    trigger: todo pedido e notificação
    logic: Registra resultado, código, plataforma, productId e id interno da conta; nunca purchaseToken, signedPayload, JWS ou o JWT da sessão.
    violation: —
    source: NFR2.2
```

## Resumo das regras

| ID | Regra | Falha |
|---|---|---|
| BR1.1 | Pedido completo e sessão válida | 400 / 401 |
| BR1.2 | Só produtos do catálogo (`pro_monthly`, `pro_semestral`, `pro_yearly`) | 422 PRODUCT_UNKNOWN |
| BR1.3 | Transação repetida não duplica; o estado é consultado de novo na loja | — |
| BR2.1 | iOS conferido na App Store Server API (JWS, bundleId, produto) | 422 INVALID_RECEIPT |
| BR2.2 | Android conferido na Play Developer API (pacote, produto, token) | 422 INVALID_RECEIPT |
| BR2.3 | Android: acknowledge antes de responder | 503 |
| BR2.4 | Loja fora do ar ou 10 s: nada muda | 503 STORE_UNAVAILABLE |
| BR2.5 | Estado da loja → active / expired / revoked / pending | — |
| BR3.1 | Assinatura da loja tem um dono só; outra conta é recusada | 422 PURCHASE_OWNED_BY_OTHER_ACCOUNT |
| BR3.2 | Primeiro pedido válido define o dono | — |
| BR3.3 | A posse acaba quando a assinatura vence ou é revogada, ou quando a conta dona é excluída | — |
| BR4.1 | Validação aprovada atualiza a `Subscription` da loja, sem rebaixar uma assinatura de outra chave | — |
| BR4.2 | Tier só de `/user/me/tier`; `revoked` e `billing_issue` não são pagos; desempate: Stripe, depois o maior vencimento | — |
| BR4.3 | Restaurar sem nada válido é 200, não erro | — |
| BR5.1 | Notificação autêntica (JWS da Apple; OIDC do Pub/Sub) | 400 / 401 |
| BR5.2 | Cada notificação uma vez | — |
| BR5.3 | Consulta a loja antes de mudar o tier | 503 |
| BR5.4 | Notificação sem dono: registrada e ignorada | — |
| BR5.5 | Falha no meio: 5xx para a loja reenviar | 5xx |
| BR6.1 | Credenciais no Secret Manager | — |
| BR6.2 | Logs sem token de compra nem payload assinado | — |
