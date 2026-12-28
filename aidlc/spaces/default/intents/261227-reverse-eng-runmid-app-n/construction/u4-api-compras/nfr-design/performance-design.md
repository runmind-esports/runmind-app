# Desenho de desempenho — U4 u4-api-compras

Fontes: `construction/u4-api-compras/nfr-requirements/performance-requirements.md` (performance-requirements), `scalability-requirements.md` (scalability-requirements), `tech-stack-decisions.md` (tech-stack-decisions) e `observability-requirements.md` (observability-requirements); `construction/u4-api-compras/functional-design/functional-spec.md` (functional-spec), Fluxos 1 e 2, `rules.md` e `entities.md`; `inception/contract-design/contract-summary.md` (contract-summary), contratos 2 e 3; `construction/u3-api-apple/nfr-design/performance-design.md`, para o leitor de chaves com cache. Código conferido no `runmid-api` em 27/dez/2026: `internal/subscription/adapters/postgres_repo.go` (`InitSchema`, `Upsert` com `ON CONFLICT (user_id, source)`, `GetActiveByUserID`), `internal/shared/database/postgres.go` (25 conexões), `go.mod` (`golang.org/x/oauth2` direta, `golang.org/x/sync` indireta).

## Orçamento do `/verify` (NFR9.1 a NFR9.4)

| Etapa | Normal | Limite |
|---|---|---|
| Corpo, campos, catálogo | < 1 ms | — |
| Credencial da loja (JWT ES256 ou token OAuth) | memória | 5 s na primeira busca do token Google |
| 1ª chamada à loja | 200–800 ms [assumption] | 10 s |
| 2ª chamada (iOS: outro ambiente; Android: acknowledge) | 0 ou 200–800 ms | 10 s |
| JWS: cadeia `x5c` + ES256 | ~1 ms | — |
| Transação no banco (trava, leitura do dono, 2 gravações) | 10–80 ms | 5 s por consulta |
| **Total** | **p95 ≤ 3 s**; parte do servidor **p95 ≤ 300 ms** | **22 s** |

- **Prazo do pedido:** `context.WithTimeout(ctx, 22*time.Second)` no handler. Cada chamada à loja usa `min(10 s, o que sobrou)`; o banco usa `min(5 s, o que sobrou)`. Ao estourar antes de gravar, BR1.3/BR2.4: resultado guardado da mesma conta (200 `ok_cached`) ou 503 `STORE_UNAVAILABLE`.
- **Parte do servidor:** `duration_ms − store_ms`, os dois na linha de log `event=subscription_verify` (observability-design.md). `store_ms` soma o tempo das chamadas às lojas e ao endpoint de token do Google.

## Clientes das lojas (NFR9.2, NFR9.5)

| Cliente | Transporte | Credencial em memória |
|---|---|---|
| App Store Server API (`api.storekit.itunes.apple.com`, `api.storekit-sandbox.itunes.apple.com`) | `&http.Client{Timeout: 10 * time.Second}` com `Transport` próprio (`MaxIdleConnsPerHost: 4`, `IdleConnTimeout: 90 s`) | JWT ES256 com validade de 60 min, assinado uma vez e reusado até faltarem 5 min; renovação dentro de `singleflight` |
| Play Developer API (`androidpublisher.googleapis.com`) | cliente de `oauth2.NewClient` com o mesmo `Transport` e `Timeout` | `google.CredentialsFromJSON(ctx, json, "https://www.googleapis.com/auth/androidpublisher")`; o `TokenSource` já é reusado até vencer (`oauth2.ReuseTokenSource`) |

- **Conexões abertas:** um `Transport` por loja mantém a conexão TLS viva entre pedidos; a segunda chamada do mesmo pedido não repete o aperto de mão.
- **Corpo da resposta:** lido com `io.LimitReader` de 1 MB.
- **Teste de NFR9.5:** 20 pedidos seguidos contra a loja falsa → 1 assinatura de JWT (contador no assinador) e 1 pedido ao endpoint de token falso.

## Chaves do Google para o webhook (NFR9.6)

O mesmo desenho do `AppleKeyCache` da U3, num tipo genérico `JWKSCache(url, ttl)`, instanciado para `https://www.googleapis.com/oauth2/v3/certs`:
- 24 h em memória, `singleflight.DoChan`, 5 s de limite;
- `kid` desconhecido: no máximo uma busca por minuto; dentro da janela, 401;
- busca falhou: segue com as chaves em memória que tiverem o `kid`; sem nenhuma, 503 (o Pub/Sub reenvia).

O código da U3 é movido para um pacote comum (`internal/shared/jwks` [assumption: nome fechado no Code Generation]) e usado pelas duas unidades. A U3 é construída antes (ordem das unidades), então a U4 só o reaproveita.

## Webhooks (NFR9.7)

- **Prazo:** `context.WithTimeout(ctx, 15*time.Second)`: até 10 s numa consulta à loja e o resto no banco.
- **Pub/Sub push:** assinatura com prazo de confirmação de 60 s. O 200 só sai depois de `processed_at` gravado.
- **Ordem do trabalho:** autenticidade → registro da `StoreNotification` → consulta à loja → transação no banco → `processed_at`. A consulta à loja fica fora da transação, para não segurar conexão nem trava por até 10 s.

## Banco (NFR9.8)

```sql
CREATE TABLE IF NOT EXISTS store_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform VARCHAR(10) NOT NULL,                -- ios | android
  store_transaction_id VARCHAR(255) NOT NULL,
  ownership_key TEXT NOT NULL,                  -- originalTransactionId ou purchaseToken
  user_id VARCHAR(255) NOT NULL,
  product_id VARCHAR(255) NOT NULL,
  kind VARCHAR(10) NOT NULL,                    -- purchase | restore
  status VARCHAR(20) NOT NULL,                  -- active | expired | revoked | pending
  environment VARCHAR(20) NOT NULL,             -- sandbox | production (NFR2.12)
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_store_tx_platform_txid ON store_transactions (platform, store_transaction_id);
CREATE INDEX IF NOT EXISTS idx_store_tx_platform_owner ON store_transactions (platform, ownership_key, updated_at DESC);
CREATE TABLE IF NOT EXISTS store_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform VARCHAR(10) NOT NULL,
  notification_id VARCHAR(255) NOT NULL,
  notification_type VARCHAR(100) NOT NULL,
  ownership_key TEXT,
  outcome VARCHAR(40),                          -- vazio até o fim
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  processed_at TIMESTAMPTZ
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_store_notif_platform_id ON store_notifications (platform, notification_id);
```

- **Onde:** no `InitSchema` de `internal/subscription`, depois do bloco atual (NFR9.15). As tabelas são novas e vazias, então `CREATE INDEX` simples não trava nada que esteja em uso.
- **`environment` em `store_transactions`:** `entities.md` não lista o campo, mas NFR2.12 pede que cada transação grave o ambiente. A coluna atende o requisito e não muda o contrato.
- **`ownership_key` como `TEXT`:** o `purchaseToken` do Play não tem tamanho documentado e passa de 150 caracteres [assumption].
- **Índice do dono com `updated_at DESC`:** a leitura "quem é o dono desta chave" (`ORDER BY updated_at DESC LIMIT 1`) sai do índice, sem ordenar.
- **`/user/me/tier`:** continua com uma consulta sobre `idx_subscriptions_user_id`. A mudança de BR4.2 é só no `WHERE` (fontes `stripe`, `app_store`, `google_play`) e no `ORDER BY` (tier, depois `source = 'stripe'` primeiro, depois `expires_at DESC NULLS LAST`).
- **Conferência:** `EXPLAIN` das cinco consultas novas numa branch do Neon com as tabelas populadas por um script de teste.

## Dependência

`golang.org/x/sync` passa de indireta para direta com o `singleflight` (`go mod tidy`), como na U3. Nenhuma outra dependência entra.
