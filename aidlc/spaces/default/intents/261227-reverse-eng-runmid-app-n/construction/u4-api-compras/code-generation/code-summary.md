# Resumo do código — U4 u4-api-compras

Repositório: `/Users/douglas.mesquita/Documents/runmid/runmid-api`, branch `main`. As mudanças estão só na árvore de trabalho: **sem commit, sem push, sem deploy e sem chamada real a Neon, Apple ou Google**. As mudanças da U3, que ainda não têm commit, foram preservadas; a U4 entrou por cima delas (`Makefile`, `pkg/config/config.go`, `cmd/api/main.go`, `.env.example`, `README.md`).

## O que foi construído

Módulo novo `internal/storepurchase/`, em camadas como `internal/user/` e `internal/clinicaltriage/` (pedido do usuário durante a etapa):

- **`domain/`**
  - `model.go`: `Platform`, `Kind`, `TxStatus`, `StoreState` (com `OwnershipLive` e `LockKeys`), `OwnerRecord.Live` e os tipos de linha.
  - O mesmo arquivo traz os erros de domínio (`ErrInvalidReceipt`, `ErrProductUnknown`, `ErrOwnedByOtherAccount`, `ErrStoreUnavailable` com `StoreError{Kind}`, `ErrNotConfigured`) e o `OwnerHash` (8 hex de SHA-256).
  - `catalog.go`: `StoreProductCatalog` como configuração (`STORE_PRODUCT_CATALOG`; vazio dá `pro_monthly`/`pro_semestral`/`pro_yearly` → `pro`).
  - `subscription_update.go`: `DecideSubscription` (BR4.1) e `IsPaid` (BR4.2).
  - `play.go`: dica de revogação do RTDN.
- **`ports/ports.go`**: `AppleStore`, `PlayStore`, `TierReader`, `Clock`, `StoreRepository` (`WithOwnershipLock`, `FindTransaction`, `RegisterNotification`, `MarkNotification`) e `StoreTx`, o trabalho dentro da transação travada.
- **`usecases/`**
  - `verify_purchase.go`: Fluxo 1. Catálogo antes da loja, consulta à loja sempre, e o resultado guardado da mesma conta (`ok_cached`) quando a loja cai.
  - `handle_notification.go`: Fluxo 2. Registro único, consulta à loja, notificação sem dono ou chave desconhecida marcada como ignorada, e 5xx em falha.
  - `apply_store_state.go`: a regra de posse sob a trava (BR3.1–BR3.3), a gravação da `StoreTransaction` (BR1.3, BR5.3), a da `Subscription` da loja (BR4.1) e o `processed_at` na mesma transação (NFR4.6).
- **`adapters/`**
  - `apple_root.go`: Apple Root CA - G3, com a impressão digital SHA-256 fixada num teste.
  - `apple_jws.go`: ES256, cadeia `x5c` na hora atual, OIDs da Apple, motivos `bad_alg`/`bad_chain`/`bad_oid`/`bad_signature`/`malformed`.
  - `appstore_verifier.go`: App Store Server API. JWT ES256 assinado uma vez e reusado até faltarem 5 min (`singleflight`); produção e, num 404, sandbox uma vez; `bundleId`/`productId`/`transactionId` conferidos; status 1/2/3/4/5 mapeado.
  - `play_verifier.go`: `subscriptionsv2.get` e `acknowledge` antes de responder. Confere o `orderId` da assinatura (inclusive `<pedido>..N`), lê o `linkedPurchaseToken` e o `testPurchase` (→ `sandbox`). O token OAuth é reusado e o `token_uri` precisa ser o do Google.
  - `storecall.go`: limite de 10 s, 1 MB lido, `Transport` com conexões vivas, `error_kind` e contagem de `store_ms`/`store_calls`.
  - `postgres_repo.go`: `pg_advisory_xact_lock(hashtextextended(...))` no começo da transação e SQL das duas tabelas e do upsert de `subscriptions`.
  - `pubsub_oidc.go`: token OIDC do Pub/Sub (RS256, `iss`, `aud`, `email`, `email_verified`, `exp` com 60 s de tolerância).
  - `handler.go` / `dto.go` / `webhooks.go`: `POST /api/v1/subscriptions/verify` (JWT, 16 KB, prazo de 22 s), `POST /api/v1/subscriptions/webhook/apple` e `/google` (públicas, 64 KB, 15 s). Os logs `subscription_verify`, `store_notification` e `store_signature_rejected` são escritos num `defer`.
  - `wiring.go`: `Build` valida a configuração no arranque (BR6.1) e nunca entrega interface com nil tipado.
- **`internal/subscription`**
  - `InitSchema` cria `store_transactions` e `store_notifications` com os índices (só cresce o esquema).
  - `domain`: `SourceAppStore`, `SourceGooglePlay`, `StatusRevoked` (`REVOKED` no `TierFromSubscription`).
  - `GetActiveByUserID` filtra as fontes `stripe`/`app_store`/`google_play` e desempata com Stripe primeiro e depois o maior `expires_at`.
- **Configuração**
  - `pkg/config`: 8 variáveis, só por nome.
  - `cmd/api/main.go`: `buildStorePurchases`, que reusa o `appleauth.KeyCache` da U3 apontado para `GoogleCertsURL`, e as rotas.
  - `Makefile`: 5 segredos com versão fixa e 3 env vars no `deploy-with-secrets`, e o alvo `store-config`.
  - `.env.example` e `README.md`.

## Testes e resultados (27/dez/2026)

| Comando | Resultado |
|---|---|
| `go test ./internal/subscription/...` (Passo 1, antes das mudanças) | `ok` |
| `go test ./internal/storepurchase/... ./internal/subscription/... -count=1` | todos `ok` |
| `TEST_DATABASE_URL=postgres://localhost:5432/postgres?sslmode=disable go test ./internal/storepurchase/... -run 'Ownership\|Concurrent' -count=1 -race` | 9/9 PASS: os 5 de concorrência e posse (cada corrida repetida 10 vezes), 1 de idempotência e 3 de desempate do tier, num schema descartável apagado no fim |
| `go test ./internal/storepurchase/... -coverprofile=/tmp/u4.cov` + `go tool cover -func` | **80,8%** sem banco; **87,8%** com `TEST_DATABASE_URL` (meta ≥ 80%) |
| `go vet ./...` e `go test -race ./... -count=1` | sem aviso; 35 pacotes `ok`, nenhum FAIL (Stripe incluído) |

- **Volume:** 90 funções de teste na U4 (188 execuções `=== RUN` em `storepurchase`, contando subtestes), mais 2 no domínio de `subscription` e 1 em `pkg/config`.
- **RED antes de cada GREEN (custom: lógica com teste antes):**
  - Passos 3 a 7, 10 a 12, configuração e `Build`: o teste foi escrito antes e falhou na compilação (`undefined: DefaultCatalog`, `NewAppleJWSVerifier`, `NewPlayClient`, `NewPostgresStore`, `decideSubscription`, `NewHandler`, `Build`, `cfg.AppStoreBundleIDList`…).
  - Passo 9, desempate do tier: RED em tempo de execução contra o Postgres. A consulta antiga devolvia `app_store` em vez de `stripe`, e a linha `revenuecat` contava como paga.
  - Posse: o RED de execução mostrou que uma reassinatura da Apple depois do vencimento era recusada; o ajuste está nas Decisões.
- **Não executado:**
  - O ensaio do `InitSchema` e o `EXPLAIN` numa branch do Neon: pede acesso ao Neon, fora desta etapa.
  - O teste de carga (10/s no `/verify`, 20/s nos webhooks): não está nos passos aprovados e fica para o Build and Test (NFR9.9, NFR9.10 como `Deferred`).
  - O CI roda sem banco: os testes de integração são pulados sem `TEST_DATABASE_URL`, e a cobertura do CI fica em 80,8%.

## Decisões

- **Posse (BR3.3):** a posse de outra conta só recusa quando o **último estado gravado do dono** (ativo ou pendente, não vencido) **e** o estado atual da loja estão em vigor. Só pelo estado da loja, a reassinatura com o mesmo `originalTransactionId` seria recusada, contra BR3.3 e o teste 4 do `security-design`. Risco: se as notificações de renovação se perderem, a linha do dono pode parecer vencida. Isso só importa para quem usa a mesma conta da loja.
- **Nomes das colunas:** saem de `entities.md` e do DDL do `performance-design`: `ownership_key`, sem `original_transaction_id` (a chave já é o `originalTransactionId` no iOS), e `outcome`, não `result`. As colunas `kind`, `notification_type`, `ownership_key` e `processed_at` vêm de `entities.md`; `environment` em `store_transactions` vem do NFR2.12 e do DDL do NFR Design.
- **iOS `pending`:** a App Store Server API não tem estado pendente (o Ask to Buy só gera transação depois de aprovado). O mapeamento para `pending` é testado no Play; no iOS cobrem-se `active`, `canceled`, `billing_issue`, `expired` e `revoked`.
- **Revogação no Play:** o `subscriptionsv2` mostra um reembolso como `EXPIRED`. O tipo 12 do RTDN (`SUBSCRIPTION_REVOKED`) só troca o rótulo para `revoked` quando a loja já diz que não há acesso; a notificação nunca dá nem mantém tier.
- **Token da App Store:** o `bid` do JWT é o primeiro de `APPSTORE_BUNDLE_IDS`. Compras do bundle `.staging` são aceitas nos JWS, mas a consulta à API usa o token do bundle de produção. Ver Pendências.
- **Pedidos de renovação no Android:** um `transactionId` base também vale quando a loja devolve `<base>..N`. A linha gravada usa o id enviado, já conferido como pedido da assinatura, para manter a idempotência.
- **Arranque (BR6.1):** um valor presente e inválido sempre derruba o arranque (`.p8` que não é EC P-256, JSON que não é `service_account`, `token_uri` fora do Google, metade do Pub/Sub, catálogo inválido). Um valor ausente derruba o arranque só com `ENV=production`; fora disso, a loja responde 503 com `config_missing`.
- **Chaves do Google:** o `appleauth.KeyCache` da U3 é reusado pela composição no `main.go`, sem mexer em `internal/appleauth/`. O adaptador recebe só um `KeyFunc`.
- **413:** o corpo leva o `code` `INVALID_INPUT` e o log leva `PAYLOAD_TOO_LARGE`, como na U3.
- **Webhooks:** uma recusa de assinatura responde com o `code` `INVALID_SIGNATURE`. As notificações TEST da Apple e `testNotification` do Play são registradas como `ignored_no_change`.

## Deviations

- **Layout em clean architecture (pedido do usuário):** o plano citava arquivos planos em `internal/storepurchase/`. O código foi reorganizado em `domain/`, `ports/`, `usecases/` e `adapters/`, e os arquivos antigos do nível raiz foram removidos (todos criados por esta unidade). O comportamento e os testes são os mesmos, realocados; os use cases ganharam testes com dublês das portas (16 funções). A regra de posse saiu do repositório e foi para `usecases/apply_store_state.go`, sobre a porta `StoreTx`. No plano, só os nomes de arquivo foram atualizados.
- **`DATABASE_URL_DIRECT` no `deploy-with-secrets`:** o `--set-secrets` tem lista fechada. Conforme a revisão da U3, `DATABASE_URL_DIRECT=DATABASE_URL_DIRECT:latest` entrou na lista, e **o segredo precisa existir no Secret Manager** antes de rodar esse alvo.
- **Pacote comum de JWKS:** o `performance-design` previa mover o leitor da U3 para `internal/shared/jwks`. Não foi movido, porque a U3 ainda está sem commit e o coordenador vai reorganizá-la; a U4 usa o `appleauth.KeyCache` pela composição.
- **`go.mod`:** não mudou nesta unidade. `golang.org/x/sync` e `golang.org/x/oauth2/google` já eram dependências; nenhum pacote novo entrou.
- **Fora dos passos aprovados:** scripts `gcloud` em `ops/store/` e `ops/monitoring/u4/`, métricas de log, alertas e painel. Ficam como lista para o mantenedor (abaixo).

## Pendências e o que o mantenedor precisa fazer antes do deploy (sempre fora da janela de rollout)

1. **App Store Connect:** criar a chave de In-App Purchase (.p8, Key ID e Issuer ID). Configurar a URL de notificações V2 de produção **e** de sandbox como `https://runmid-api-620849332552.us-central1.run.app/api/v1/subscriptions/webhook/apple`, e depois usar "Request a Test Notification".
2. **Play Console:**
   - Criar a conta de serviço `play-api@runmind-483617.iam.gserviceaccount.com` e ativar a API `androidpublisher`.
   - Convidar a conta com as permissões "Ver dados financeiros" e "Gerenciar pedidos e assinaturas".
   - Conferir a cota da API.
   - Depois do deploy, ligar o tópico (Monetização → notificações em tempo real) e mandar a notificação de teste.
3. **Pub/Sub:**
   - Tópico `play-rtdn`, com `roles/pubsub.publisher` só para `google-play-developer-notifications@system.gserviceaccount.com`.
   - Conta de push `pubsub-push-store@runmind-483617.iam.gserviceaccount.com`, sem papéis de projeto; o agente do Pub/Sub recebe `roles/iam.serviceAccountTokenCreator` nela.
   - Assinatura push `play-rtdn-push` para `.../api/v1/subscriptions/webhook/google`, com `--push-auth-service-account` e `--push-auth-token-audience=<PUBSUB_PUSH_AUDIENCE>`.
   - Parâmetros da assinatura: `--ack-deadline=60 --min-retry-delay=10s --max-retry-delay=600s --message-retention-duration=7d --expiration-period=never`.
4. **Secret Manager:**
   - Criar `APPSTORE_PRIVATE_KEY`, `APPSTORE_KEY_ID`, `APPSTORE_ISSUER_ID`, `PLAY_SERVICE_ACCOUNT_JSON` e `PUBSUB_PUSH_AUDIENCE` na versão 1, com os valores lidos de arquivo local.
   - Dar `secretAccessor` à conta de execução do Cloud Run.
   - Se for usar `make deploy-with-secrets`, conferir que `DATABASE_URL_DIRECT` existe.
5. Rodar **`make store-config`** antes do push: o CI só troca a imagem, e em produção o serviço não sobe sem os segredos. Isso também vale para o push que leva a U3 junto.
6. Ensaio do `InitSchema` e `EXPLAIN` numa branch do Neon; `go vet ./...` e `go test ./...` antes do deploy (NFR5.3).
7. Métricas de log, alertas e painel do `monitoring-design`, criados no GCP.
8. **Pendências de código para decidir:**
   - Token da App Store para o bundle `.staging`: hoje a API usa só o primeiro bundle.
   - Mover o leitor de JWKS para um pacote comum quando a U3 for reorganizada.
   - O `--set-secrets` atual não tem `STRIPE_PRO_SEMESTRAL_PRICE`. Isso já era assim antes e não foi mexido.
