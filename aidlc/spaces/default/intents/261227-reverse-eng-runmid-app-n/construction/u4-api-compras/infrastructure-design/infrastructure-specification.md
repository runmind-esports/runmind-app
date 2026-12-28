# Especificação de infraestrutura — U4 u4-api-compras

Fontes: `construction/u4-api-compras/nfr-design/performance-design.md` (performance-design), `security-design.md` (security-design), `scalability-design.md` (scalability-design), `reliability-design.md` (reliability-design), `observability-design.md` (observability-design), `logical-components.md` (logical-components) e `reviews/review-01.md` (R-01, R-02); `construction/u4-api-compras/functional-design/functional-spec.md` (functional-spec) e `rules.md` (BR1.2, BR5.1, BR6.1); `inception/domain-design/components.md` (components); `inception/contract-design/contract-summary.md` (contract-summary), contratos 2 e 3 e open items; `project.md` (Forbidden). Código conferido em 27/dez/2026: `runmid-api/.github/workflows/ci.yml`, `Makefile` (`--set-secrets ...:latest` nos segredos atuais), `cmd/api/main.go` (`subscriptionRepo.InitSchema()` antes do `ListenAndServe`), `pkg/config/config.go`; URL do serviço em `runmid-app/scripts/deploy.sh`.

A U4 roda dentro do `runmid-api`. Recursos novos, todos no projeto `runmind-483617` (número `620849332552`): 5 segredos, 3 variáveis de ambiente, 2 contas de serviço, 1 tópico e 1 assinatura push do Pub/Sub, 2 tabelas no Neon, 4 métricas de log, 7 alertas (os 6 do NFR Design mais um da fila do Pub/Sub) e 1 painel. Fora do Google Cloud só a configuração nos consoles das lojas.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Cloud Run `runmid-api`, `us-central1` (existente) | logical-components; NFR9.11 |
| Rede | Entrada pública já existente. Rotas novas: `POST /api/v1/subscriptions/verify` (JWT), `POST /api/v1/subscriptions/webhook/apple` e `/webhook/google` (públicas, autenticadas no código). Saída HTTPS fixa para `api.storekit.itunes.apple.com`, `api.storekit-sandbox.itunes.apple.com`, `androidpublisher.googleapis.com`, `oauth2.googleapis.com`, `www.googleapis.com/oauth2/v3/certs` | contrato 3; security-design, hosts fixos |
| Autenticação do push | o serviço é público; o token OIDC do Pub/Sub é conferido no código (`aud`, `email`), não pelo IAM do Cloud Run | o mesmo serviço atende o app sem IAM; contrato 3 |
| Armazenamento | Neon Postgres atual: `store_transactions`, `store_notifications` e índices, no `InitSchema` de `internal/subscription` | performance-design, Banco |
| Ambientes | Um só backend (produção), que aceita compras de sandbox e grava `environment` | NFR2.12; não há `runmid-api` de staging |
| Configuração | segredos com versão fixa e env vars postos com `gcloud run services update` antes do push do código | o CI troca só a imagem; BR6.1 falha cedo no arranque |
| IaC | script `gcloud` idempotente e arquivos versionados no `runmid-api` (`ops/store/` e `ops/monitoring/u4/`) [assumption: caminhos no Code Generation]; cada recurso tem o comando de remoção ao lado | mesmo padrão do `Makefile` |
| Tamanho | sem mudança (512 MiB, 1 CPU); conferir concorrência e máximo de instâncias com `gcloud run services describe` | scalability-design |
| Custo | Pub/Sub e métricas de log em volume de centenas por dia: dentro da cota gratuita [assumption]; Secret Manager: 5 segredos ativos, centavos por mês | FinOps |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| Secret Manager | segredos | `APPSTORE_PRIVATE_KEY`, `APPSTORE_KEY_ID`, `APPSTORE_ISSUER_ID`, `PLAY_SERVICE_ACCOUNT_JSON`, `PUBSUB_PUSH_AUDIENCE`; montados como env com **versão fixa** (`:1`), não `latest` | acesso `roles/secretmanager.secretAccessor` por segredo, só para a conta de execução do Cloud Run |
| Cloud Run env vars | configuração | `APPSTORE_BUNDLE_IDS` (`com.br.runmind.app,com.br.runmind.app.staging`), `PUBSUB_PUSH_SERVICE_ACCOUNT`, catálogo de produtos (`pro_monthly`, `pro_semestral`, `pro_yearly` → tier) [assumption: nome da variável no Code Generation] | valores com vírgula usam `--update-env-vars "^;^..."` |
| Pub/Sub, tópico `play-rtdn` [assumption: nome] | fila | `roles/pubsub.publisher` só para `google-play-developer-notifications@system.gserviceaccount.com` | ligado no Play Console (Monetização → notificações em tempo real) |
| Pub/Sub, assinatura `play-rtdn-push` | entrega push | endpoint `https://runmid-api-620849332552.us-central1.run.app/api/v1/subscriptions/webhook/google`; `--push-auth-service-account=<conta de push>`; `--push-auth-token-audience=<PUBSUB_PUSH_AUDIENCE>`; `--ack-deadline=60`; `--min-retry-delay=10s --max-retry-delay=600s`; `--message-retention-duration=7d`; `--expiration-period=never`; sem fila de mortas | sem `never`, uma assinatura sem tráfego por 31 dias é apagada |
| Conta de serviço de push (`pubsub-push-store@...`) [assumption: nome] | identidade do token OIDC | nenhum papel de projeto; o agente do Pub/Sub (`service-620849332552@gcp-sa-pubsub.iam.gserviceaccount.com`) recebe `roles/iam.serviceAccountTokenCreator` nela | seu e-mail é o `PUBSUB_PUSH_SERVICE_ACCOUNT` |
| Conta de serviço da Play API (`play-api@...`) [assumption: nome] | cliente da Google Play Developer API | API `androidpublisher.googleapis.com` ativada no projeto; conta convidada no Play Console com "Ver dados financeiros" e "Gerenciar pedidos e assinaturas"; chave JSON só no Secret Manager | se a política da organização bloquear chaves, a revisão é usar a própria conta do Cloud Run (tech-stack-decisions) |
| App Store Connect | credencial e notificações | chave de In-App Purchase (.p8, Key ID, Issuer ID); URL de notificações V2 de produção **e** de sandbox = `https://runmid-api-620849332552.us-central1.run.app/api/v1/subscriptions/webhook/apple` | teste com "Request a Test Notification" da App Store Server API |
| Neon Postgres | banco | tabelas e índices novos com `IF NOT EXISTS`; tabelas vazias, `CREATE INDEX` simples; `pg_advisory_xact_lock` (vale também no endpoint `-pooler`, porque é de transação) | ensaio e `EXPLAIN` numa branch do Neon |
| Cloud Logging / Monitoring | observabilidade | monitoring-design.md | canal "mantenedor" criado na U3 |

## Notas de desenho fechadas aqui (R-01 e R-02 do NFR Design)

| Achado | Decisão |
|---|---|
| R-01: gravação de estado um pouco anterior | Aceito e registrado: a consulta à loja fica fora da transação, então o estado gravado pode ser o de uma consulta feita milissegundos antes de outra. A trava impede só a escrita simultânea, não essa ordem. A próxima notificação ou o próximo `/verify` grava o estado atual. Sem guarda de data na v1; o alerta "5xx nos webhooks" e o "Restaurar compras" cobrem o caso. |
| R-02: travas com `linkedPurchaseToken` | As duas chaves (a nova e a ligada) são travadas no começo da transação, em ordem alfabética do texto `store_owner:<plataforma>:<chave>`, antes de qualquer leitura de dono; as duas leituras de dono acontecem sob as duas travas. Quinto teste: contas A e B, B com `linkedPurchaseToken` = token de A, ao mesmo tempo que uma renovação de A → nenhum impasse e um dono só. |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| `JWKSCache` (pacote comum) | U3 | U4 (chaves do Google) | uma instância por URL |
| Tabela `subscriptions` e `GetActiveByUserID` | backend existente | U4, web, `chat-agent`, U12 | mudança só no `WHERE` e no `ORDER BY` |
| Canal de e-mail "mantenedor" | U3 | U4 | alertas do `runmid-api` |
| Catálogo de produtos | U4 | U12 (product IDs nas lojas) | os mesmos IDs nas duas lojas e no backend (open item do contrato 2) |
