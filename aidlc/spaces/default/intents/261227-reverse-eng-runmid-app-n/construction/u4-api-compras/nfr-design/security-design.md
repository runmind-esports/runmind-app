# Desenho de segurança — U4 u4-api-compras

Fontes: `construction/u4-api-compras/nfr-requirements/security-requirements.md` (security-requirements), `tech-stack-decisions.md` (tech-stack-decisions), `scalability-requirements.md` (NFR9.13) e `reviews/review-01.md` (R-01 Major, R-02, R-03); `construction/u4-api-compras/functional-design/rules.md`, BR1.1 a BR6.2, e `functional-spec.md`; `inception/contract-design/contract-summary.md` (contract-summary), contratos 2 e 3; `project.md` (Forbidden: sem deploy de backend na janela de rollout; nada fora do Google Cloud). Código conferido no `runmid-api` em 27/dez/2026: `internal/shared/middleware/jwt.go` (`JWTAuth`, que põe o `sub` no contexto), `internal/subscription/adapters/handler.go` (`/webhook/stripe` público), `Makefile` (`--set-secrets ...:latest`), `internal/training/adapters/postgres_repo.go` (uso de `BeginTx`).

## Visão das camadas

```
/verify (grupo protegido, JWTAuth)          /webhook/apple, /webhook/google (públicos)
  corpo ≤ 16 KB -> 413                         corpo ≤ 64 KB -> 413
  campos, ids com formato -> 400 / 422         Apple: JWS signedPayload + cadeia -> 400
  catálogo -> 422 PRODUCT_UNKNOWN              Google: OIDC do Pub/Sub -> 401
  loja (hosts fixos, 10 s) -> 422 / 503        registro StoreNotification (único)
  JWS da transação + cadeia (iOS)              loja: estado atual (hosts fixos, 10 s)
  transação no banco com trava do dono         transação no banco com trava do dono
    dono de outra conta -> 422                 processed_at -> 200
  200 VerifyResponse
```

<!-- Text fallback: o /verify passa pelo JWT da sessão, limite de 16 KB, campos e catálogo, consulta à loja com hosts fixos, conferência do JWS no iOS e uma transação no banco que trava a chave de posse e recusa outra conta com 422. Os webhooks passam por limite de 64 KB, conferência da assinatura da Apple ou do token OIDC do Google, registro único da notificação, consulta à loja e a mesma transação com trava antes de marcar processed_at. -->

## Posse única sob concorrência (NFR2.4, NFR9.13) — R-01

**Problema:** no Android, a `ownership_key` é o `purchaseToken` e o `store_transaction_id` é o `orderId`, que muda a cada renovação. Duas contas que mandam o mesmo token com `orderId` diferentes, ao mesmo tempo, não colidem no índice único de `(platform, store_transaction_id)`. O mesmo vale no iOS, com o mesmo `originalTransactionId` e `transactionId` diferentes.

**Decisão:** toda leitura do dono e toda gravação de uma `ownership_key` acontecem numa transação do banco que começa com uma trava consultiva dessa chave.

```
BEGIN (sql.TxOptions padrão, READ COMMITTED)
  SELECT pg_advisory_xact_lock(hashtextextended('store_owner:' || $platform || ':' || $key, 0))
    -- com linkedPurchaseToken: trava as duas chaves, em ordem alfabética
  dono := SELECT user_id FROM store_transactions
            WHERE platform = $1 AND ownership_key = $2 ORDER BY updated_at DESC LIMIT 1
  SE dono existe, dono != conta do pedido, a conta dono existe em users
     E o estado da loja deste pedido está em vigor (BR3.3) -> ROLLBACK; 422
  INSERT INTO store_transactions ... ON CONFLICT (platform, store_transaction_id)
     DO UPDATE SET user_id, status, expires_at, updated_at        -- BR1.3, BR3.3
  upsert de subscriptions (user_id, source) seguindo BR4.1
COMMIT
```

- **Por que a trava funciona:** a segunda transação espera a primeira terminar. Quando lê o dono, já vê a linha gravada pela primeira e recusa com 422.
- **Escopo da trava:** `pg_advisory_xact_lock` é liberada no `COMMIT` ou `ROLLBACK`, inclusive se a conexão cair. Ela dura só o trabalho no banco (milissegundos), porque a consulta à loja acontece antes do `BEGIN`.
- **Colisão de hash:** duas chaves com o mesmo hash de 64 bits só esperam uma pela outra; nada fica errado.
- **Webhooks:** BR5.3 usa a mesma transação com a mesma trava. Um `/verify` e uma notificação da mesma chave ao mesmo tempo nunca gravam a `Subscription` fora de ordem.
- **Prazo:** a transação toda usa o contexto de 5 s por consulta (reliability-design.md). Esperar a trava conta nesse prazo.

| Alternativa | Por que não |
|---|---|
| Índice único em `(platform, ownership_key)` | a tabela guarda várias transações por chave (renovações, restaurações) e a posse muda de dono quando a assinatura acaba (BR3.3). Seria preciso uma tabela nova de posse, que o Functional Design não tem |
| `SELECT ... FOR UPDATE` na linha do dono | não trava nada quando a chave ainda não tem linha, que é exatamente o caso da primeira compra disputada |
| Trava em memória no processo | não vale com mais de uma instância do Cloud Run |

**Testes (com o Postgres de teste e 2 goroutines):**
1. Android: contas A e B, mesmo `purchaseToken`, `orderId` diferentes, loja falsa dizendo `active` → uma resposta 200 e uma 422 `PURCHASE_OWNED_BY_OTHER_ACCOUNT`; uma conta só em `store_transactions` para aquela chave; só a dona tem a `Subscription` `google_play` ativa.
2. iOS: o mesmo com o mesmo `originalTransactionId` e `transactionId` diferentes.
3. Um `/verify` e uma notificação da mesma chave ao mesmo tempo → estado final igual ao da loja falsa.
4. Assinatura vencida de A, B compra de novo com a mesma chave → B vira dono (BR3.3), sem 422.

## Conferência das lojas (NFR2.2, NFR2.3, NFR2.5, NFR2.6)

| Ponto | Como |
|---|---|
| JWS da Apple (`signedTransactionInfo`, `signedRenewalInfo`, `signedPayload`) | `alg` = ES256 só (`jwt.WithValidMethods`); o `x5c` do cabeçalho vira `[]*x509.Certificate`; `leaf.Verify` com `Roots` = Apple Root CA - G3 (PEM no código, é público) e `Intermediates` = `x5c[1:]`, na hora atual; folha e intermediário com os OIDs de extensão da Apple (`1.2.840.113635.100.6.11.1` e `1.2.840.113635.100.6.2.1`), como fazem as bibliotecas oficiais da Apple; a chave pública da folha confere a assinatura |
| Campos iOS | `bundleId` em `APPSTORE_BUNDLE_IDS` (prod e staging); `productId` igual ao do pedido; `transactionId` igual ao pedido |
| Campos Android | `packageName` = `com.br.runmind.app` [assumption: o sabor staging compra com o pacote de produção nas faixas de teste; senão a lista ganha `com.br.runmind.app.staging`]; produto da linha igual ao do pedido; `transactionId` igual a `latestOrderId` ou a um `orderId` das linhas |
| Token OIDC do Pub/Sub | `Authorization: Bearer`; RS256 só; chave pelo `kid` no `JWKSCache` do Google; `iss` = `https://accounts.google.com`; `aud` = `PUBSUB_PUSH_AUDIENCE`; `email` = `PUBSUB_PUSH_SERVICE_ACCOUNT`; `email_verified` verdadeiro; `exp` com 60 s de tolerância |
| Teste | cadeia de teste própria (raiz, intermediário, folha) gerada no teste; a raiz de teste é injetada só no teste pelo construtor; nenhum teste chama Apple ou Google (NFR5.2) |

- **A notificação não decide (NFR2.7):** depois de autenticada, a notificação só diz *qual* chave mudou. O estado vem sempre da consulta à loja feita no mesmo pedido (BR5.3).
- **Ordem barata primeiro:** nos webhooks, tamanho → JSON → cabeçalho (`alg`, `kid`, `x5c` presentes) → criptografia. Um corpo inválido custa quase nada.

## Hosts fixos e ids no caminho (NFR2.11)

- As URLs base são constantes no código; nada do pedido entra no host.
- `transactionId` só com `^[A-Za-z0-9._-]{1,255}$` e `purchaseToken` só com `^[A-Za-z0-9._-]{1,4096}$`. Fora disso: 422 `INVALID_RECEIPT`, sem chamar a loja.
- Os ids entram no caminho com `url.PathEscape`.

## Ambiente (NFR2.12)

- O serviço de produção consulta primeiro a App Store de produção; com "transação não existe" (404 da API), tenta a de sandbox uma vez (BR2.1). O ambiente que respondeu é gravado em `store_transactions.environment` e em `subscriptions.environment`.
- No Android, o ambiente vem do campo `testPurchase` da resposta do Play: presente → `sandbox`.

## Segredos e rotação (NFR2.8) — R-02

| Segredo (Secret Manager) | Uso |
|---|---|
| `APPSTORE_PRIVATE_KEY` (.p8), `APPSTORE_KEY_ID`, `APPSTORE_ISSUER_ID` | JWT ES256 da App Store Server API |
| `PLAY_SERVICE_ACCOUNT_JSON` | token OAuth da Play Developer API |
| `PUBSUB_PUSH_AUDIENCE` | `aud` esperado no token do Pub/Sub |

Os nomes são propostos [assumption]; `PUBSUB_PUSH_SERVICE_ACCOUNT`, `APPSTORE_BUNDLE_IDS` e o catálogo são variáveis de ambiente comuns, porque não são segredos.

- **Versões fixas, não `latest`:** os segredos novos entram no `--set-secrets` com número de versão (`APPSTORE_PRIVATE_KEY=APPSTORE_PRIVATE_KEY:1`). O Cloud Run lê o segredo de variável de ambiente quando a instância sobe. Com `latest`, uma instância nova da mesma revisão poderia pegar uma versão nova e quebrada sem nenhum deploy, inclusive na janela de rollout.
- **Validação no arranque (BR6.1):** o serviço confere no arranque que a .p8 é uma chave EC P-256 e que o JSON é `"type": "service_account"`. Com versão fixa, isso só falha num deploy. O Cloud Run não passa tráfego para uma revisão que não sobe, e a anterior continua atendendo login, Stripe e tier.
- **Rotação, sempre fora da janela:**
  1. criar a chave nova (App Store Connect ou conta de serviço do Play), sem apagar a antiga;
  2. acrescentar a versão nova no Secret Manager;
  3. deploy fixando a versão nova;
  4. um `/verify` de sandbox para conferir;
  5. revogar a chave antiga 24 h depois e desativar a versão antiga.
- **Vazamento durante a janela:** revogar a chave na loja na hora. O `/verify` passa a responder 503 `STORE_UNAVAILABLE` (`error_kind=store_auth`), e o alerta de 503 dispara. Pôr a chave nova exige deploy, proibido na janela: o mantenedor decide entre pausar o rollout escalonado para fazer o deploy ou esperar a janela fechar. Enquanto isso, quem já é assinante mantém o tier, porque o tier lido não depende da loja.

## Logs (NFR2.9)

- Uma linha por pedido com tipo próprio, só com os campos de `observability-design.md`.
- Nunca: `purchaseToken`, `signedPayload`, JWS, token OIDC, JWT da sessão, chave da loja, corpo da resposta da loja, mensagem de erro de biblioteca. A `ownership_key` aparece só como `owner_hash` (8 caracteres de SHA-256), quando for preciso correlacionar.
- Teste que captura a saída do `zerolog` e procura os valores de teste.

## Rotas públicas e abuso (NFR2.10) — decisão sobre limite de taxa (R-03)

- **Limite de corpo:** middleware por rota com `http.MaxBytesReader`: 16 KB no `/verify`, 64 KB nos webhooks. `*http.MaxBytesError` → 413, sem ler o resto.
- **Sem limite de taxa na v1 (decisão):**
  - `/verify` exige sessão; quem abusa é uma conta conhecida, que aparece no log por `user_id`;
  - nos webhooks, um pedido falso custa uma conferência de assinatura (alguns milissegundos), depois de passar pelo tamanho e pelo cabeçalho;
  - um limite em memória não vale com várias instâncias, e o Cloud Armor exige um balanceador na frente (infraestrutura nova);
  - a cota da Play Developer API é conferida antes do lançamento (NFR9.16, scalability-design.md).
- **Sinais de abuso (alertas em `observability-design.md`):** mais de 200 `/verify` em 15 min no total, e mais de 50 recusas de assinatura nos webhooks em 15 min. Se dispararem, a revisão é um teto por conta no `/verify` (por exemplo 30 pedidos em 10 min) numa entrega própria, fora da janela.

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Recibo inventado ou de outro app | consulta à loja, cadeia até a Apple Root CA - G3, `bundleId`/`packageName` | NFR2.2, NFR2.3 |
| Assinatura de outra conta | `sub` do JWT como dono; trava consultiva por chave na transação | NFR2.1, NFR2.4 |
| Notificação forjada | JWS + cadeia (Apple); OIDC com `aud` e `email` (Google) | NFR2.5, NFR2.6 |
| Notificação velha ou fora de ordem | estado sempre da loja | NFR2.7 |
| Segredo no código ou rotação quebrada | Secret Manager com versão fixa; rotação fora da janela | NFR2.8 |
| Vazamento por log | campos permitidos; `owner_hash` | NFR2.9 |
| Abuso das rotas | limites de corpo; ordem barata primeiro; alertas | NFR2.10 |
| Chamada a outro host | URLs constantes; ids com formato e `PathEscape` | NFR2.11 |
| Compra de sandbox em produção | aceita e gravada como `sandbox` | NFR2.12 |
