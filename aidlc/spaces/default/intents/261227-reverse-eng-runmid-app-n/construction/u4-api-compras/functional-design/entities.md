# Entidades — U4 u4-api-compras

Fontes:
- `inception/contract-design/contract-summary.md`: contratos 2 e 3;
- `inception/units-generation/unit-of-work.md`: seção U4;
- `inception/domain-design/components.md`: `PurchaseVerification` e `UserTier`;
- `inception/requirements-analysis/requirements.md`: FR9.1 a FR9.4, C-T1 e C-T3;
- respostas Q1 e Q2 de `functional-design-questions.md`;
- o código atual do `runmid-api`: `internal/subscription`, com a tabela `subscriptions` e os planos do Stripe.

```yaml
entities:
  - name: Subscription
    description: >
      Já existe (tabela subscriptions): uma linha por conta e por fonte (índice único user_id + source).
      A U4 acrescenta duas fontes e um status; o tier continua sendo lido por GET /api/v1/subscriptions/user/me/tier,
      sem mudança no formato.
    existing: true
    attributes:
      - name: source
        type: enum
        existing: true
        allowed_values: [stripe, app_store, google_play]
        description: app_store e google_play são novos.
      - name: status
        type: enum
        existing: true
        allowed_values: [active, canceled, expired, billing_issue, revoked]
        description: revoked é novo (reembolso ou revogação pela loja); conta como plano grátis.
      - {name: tier, type: string, existing: true, description: "pro (Q1)"}
      - {name: interval, type: string, existing: true, description: "monthly, semestral ou yearly, do produto (Q1)"}
      - name: external_id
        type: string
        existing: true
        description: >
          Nas lojas: o originalTransactionId (iOS) ou o purchaseToken atual (Android). É a chave que liga
          a assinatura da loja a uma conta só (Q2).
      - {name: product_id, type: string, existing: true, description: o productId da loja}
      - {name: store, type: string, existing: true, description: "app_store ou google_play"}
      - {name: environment, type: string, existing: true, allowed_values: [sandbox, production]}
      - {name: expires_at, type: timestamp, existing: true}
      - {name: purchased_at, type: timestamp, existing: true}
      - {name: last_event_id, type: string, existing: true, description: última transação ou notificação aplicada}
    relationships:
      - {to: StoreTransaction, cardinality: one-to-many, via: external_id = StoreTransaction.ownership_key}

  - name: StoreTransaction
    description: >
      Nova. Uma linha por transactionId recebido em /verify, com o resultado já calculado. Atende a
      "a mesma transactionId repetida devolve o mesmo resultado, sem duplicar nada" (contrato 2).
    attributes:
      - {name: id, type: uuid, required: true, unique: true}
      - {name: platform, type: enum, required: true, allowed_values: [ios, android]}
      - {name: store_transaction_id, type: string, required: true, description: "o id que a loja devolveu: iOS transactionId; Android orderId da assinatura (BR2.2), nunca só o enviado pelo app"}
      - name: ownership_key
        type: string
        required: true
        description: >
          iOS: originalTransactionId (o mesmo em todas as renovações). Android: o purchaseToken; quando a
          loja informa linkedPurchaseToken, herda o dono do token ligado.
      - {name: user_id, type: string, required: true, description: a conta dona (Q2)}
      - {name: product_id, type: string, required: true}
      - {name: kind, type: enum, required: true, allowed_values: [purchase, restore]}
      - {name: status, type: enum, required: true, allowed_values: [active, expired, revoked, pending]}
      - {name: expires_at, type: timestamp, required: false}
      - {name: created_at, type: timestamp, required: true}
      - {name: updated_at, type: timestamp, required: true}
    constraints:
      - "único (platform, store_transaction_id)"
      - "índice em (platform, ownership_key)"
    relationships:
      - {to: User, cardinality: many-to-one, via: user_id}

  - name: StoreNotification
    description: >
      Nova. Uma linha por notificação de loja recebida, para processar cada uma uma vez só (contrato 3).
    attributes:
      - {name: id, type: uuid, required: true, unique: true}
      - {name: platform, type: enum, required: true, allowed_values: [ios, android]}
      - {name: notification_id, type: string, required: true, description: "notificationUUID (Apple) ou messageId (Pub/Sub)"}
      - {name: notification_type, type: string, required: true, description: "tipo informado pela loja (ex.: DID_RENEW, SUBSCRIPTION_REVOKED)"}
      - {name: ownership_key, type: string, required: false}
      - {name: outcome, type: enum, required: true, allowed_values: [applied, ignored_unknown_owner, ignored_no_change]}
      - {name: received_at, type: timestamp, required: true}
      - {name: processed_at, type: timestamp, required: false, description: vazio enquanto não terminou}
    constraints:
      - "único (platform, notification_id)"

  - name: StoreProductCatalog
    description: >
      Configuração do serviço, não tabela: productId da loja → tier e período (Q1). Valores iniciais
      pro_monthly → pro/monthly, pro_semestral → pro/semestral, pro_yearly → pro/yearly.
    value_object: true
    attributes:
      - {name: product_id, type: string, required: true}
      - {name: tier, type: string, required: true, allowed_values: [pro]}
      - {name: interval, type: string, required: true, allowed_values: [monthly, semestral, yearly]}

  - name: VerifyRequest
    description: Corpo de POST /api/v1/subscriptions/verify (contrato 2). Não é persistido.
    value_object: true
    attributes:
      - {name: platform, type: enum, required: true, allowed_values: [ios, android]}
      - {name: kind, type: enum, required: true, allowed_values: [purchase, restore]}
      - {name: productId, type: string, required: true}
      - {name: transactionId, type: string, required: true}
      - {name: purchaseToken, type: string, required: false, description: obrigatório no Android}

  - name: VerifyResponse
    description: Resposta 200 do contrato 2.
    value_object: true
    attributes:
      - {name: transactionId, type: string, required: true}
      - {name: tier, type: string, required: true, description: o tier da conta depois da validação, no vocabulário de /user/me/tier}
      - {name: status, type: enum, required: true, allowed_values: [active, expired, revoked, pending]}
      - {name: expiresAt, type: timestamp, required: false}
```

## Resumo

- **Subscription** já existe. Ganha duas fontes (`app_store`, `google_play`) e o status `revoked`. Continua sendo uma linha por conta e por fonte, e o tier é lido como hoje.
- **StoreTransaction** (tabela nova) guarda cada `transactionId` recebido e o resultado. Também liga a assinatura da loja à sua conta dona pela `ownership_key`; uma segunda conta é recusada [Q2].
- **StoreNotification** (tabela nova) garante que cada notificação das lojas é processada uma vez.
- **StoreProductCatalog** é configuração do serviço, não tabela. Os IDs dos produtos das lojas são os mesmos dos planos do Stripe e dão o tier `pro` [Q1].
- **Elementos novos e de onde vêm:**
  - `StoreTransaction`: contrato 2 ("cada `transactionId` é tratada uma vez") e Q2 (dono único);
  - `StoreNotification`: contrato 3 ("uma vez só");
  - as fontes `app_store`/`google_play`: FR9.2;
  - o status `revoked`: contrato 2 (`status: revoked`).
