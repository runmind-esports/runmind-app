# Componentes lógicos — U4 u4-api-compras

Fontes: `construction/u4-api-compras/nfr-requirements/tech-stack-decisions.md` (tech-stack-decisions), `security-requirements.md`, `reliability-requirements.md` e `scalability-requirements.md`; `construction/u4-api-compras/functional-design/functional-spec.md` (functional-spec) e `entities.md`; `inception/contract-design/contract-summary.md` (contract-summary), contratos 2 e 3; os outros arquivos desta etapa. Código conferido no `runmid-api` em 27/dez/2026: `internal/subscription` (`adapters`, `domain`, `ports`), `internal/user/usecases/delete_account.go`.

A U4 roda dentro do `runmid-api`, no pacote `internal/subscription`. Fora dele, ela precisa de recursos no mesmo projeto do Google Cloud: segredos no Secret Manager, um tópico e uma assinatura push do Pub/Sub, métricas, alertas e um painel. Nada fora do Google Cloud.

| Componente | Responsabilidade NFR | Depende de | Se falhar | Alcance |
|---|---|---|---|---|
| `VerifyHandler` | sessão, 16 KB, campos, linha de log, prazo de 22 s | `JWTAuth`, `VerifyPurchaseUseCase` | 500 pelo `gin.Recovery()`, com log `panic` | o pedido |
| `StoreWebhookHandler` (Apple, Google) | 64 KB, autenticidade, registro único, 15 s | `AppleJWSVerifier`, `PubSubTokenVerifier`, `ApplyStoreStateUseCase` | 4xx/5xx; a loja reenvia | a notificação |
| `VerifyPurchaseUseCase` / `ApplyStoreStateUseCase` | ordem das etapas, classificação de falhas, transação com trava | clientes das lojas, `StoreRepository` | erro tipado | o pedido |
| `AppStoreClient` | JWT ES256 em memória, hosts fixos, 10 s, produção → sandbox | `APPSTORE_*` (Secret Manager) | 503 `STORE_UNAVAILABLE` | compras iOS |
| `PlayClient` | `TokenSource` reusado, `subscriptionsv2.get`, `acknowledge`, 10 s | `PLAY_SERVICE_ACCOUNT_JSON` | 503 | compras Android |
| `AppleJWSVerifier` | ES256, cadeia até a Apple Root CA - G3, OIDs | certificado raiz no código | 422 no verify, 400 no webhook | iOS |
| `PubSubTokenVerifier` | OIDC RS256, `aud`, `email` | `JWKSCache` do Google | 401; o Pub/Sub reenvia | webhook Google |
| `JWKSCache` (compartilhado com a U3) | 24 h, `singleflight`, janelas | `googleapis.com/oauth2/v3/certs` | segue com chave em memória; sem chave, 503 | webhook Google |
| `StoreRepository` | `store_transactions`, `store_notifications`, trava `pg_advisory_xact_lock`, upsert de `subscriptions` | Postgres (Neon) | rollback e 500/5xx | compras e tier |
| `SubscriptionRepository.GetActiveByUserID` (alterado) | filtro de fonte e desempate de BR4.2 | Postgres | 500 no tier | tier de todos (web, chat-agent, app) |
| Pub/Sub (tópico + assinatura push) | entrega das notificações do Play, 60 s, retenção de 7 dias | Play Console | notificações atrasam; "Restaurar compras" recupera | Android |
| Métricas, alertas e painel | NFR8.3, NFR8.4 | linhas de log | sem aviso; o serviço segue | operação |

## Isolamento e alcance

- **Loja fora do ar** afeta só compras e notificações daquela plataforma. O tier já gravado continua sendo lido (`/user/me/tier` não chama loja).
- **Ponto compartilhado de maior alcance:** `GetActiveByUserID`, que o chat-agent e a web também usam. A mudança é só no `WHERE` e no `ORDER BY`, coberta pelos testes atuais do Stripe e por testes novos de desempate (NFR7.3).
- **Segredos com versão fixa:** um segredo errado só aparece no deploy, e a revisão anterior segue no ar (security-design.md).
- **Stripe separado:** as rotas novas não passam pelo `HandleWebhook` do Stripe nem pelo cliente do Stripe.
- **Exclusão de conta:** o `DeleteAccountUseCase` atual apaga `subscriptions`; as tabelas novas ficam para a decisão da U13. Enquanto isso, BR3.3 trata a conta dona inexistente como posse acabada.

## Configuração nova

| Chave | Tipo | Onde |
|---|---|---|
| `APPSTORE_PRIVATE_KEY`, `APPSTORE_KEY_ID`, `APPSTORE_ISSUER_ID` | segredo | Secret Manager, versão fixa |
| `PLAY_SERVICE_ACCOUNT_JSON` | segredo | Secret Manager, versão fixa |
| `PUBSUB_PUSH_AUDIENCE` | segredo | Secret Manager, versão fixa |
| `PUBSUB_PUSH_SERVICE_ACCOUNT`, `APPSTORE_BUNDLE_IDS`, catálogo de produtos | configuração | variáveis de ambiente do Cloud Run |
