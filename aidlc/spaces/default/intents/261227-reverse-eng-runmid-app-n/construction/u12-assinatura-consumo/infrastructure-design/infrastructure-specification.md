# Especificação de infraestrutura — U12 u12-assinatura-consumo

Fontes: `construction/u12-assinatura-consumo/nfr-design/performance-design.md` (performance-design), `security-design.md` (security-design) e `logical-components.md` (logical-components), com a revisão `nfr-design/reviews/review-01.md` (R-03 resolvido aqui); `construction/u12-assinatura-consumo/nfr-requirements/tech-stack-decisions.md` (NFR1.3); `construction/u12-assinatura-consumo/functional-design/functional-spec.md` (functional-spec), "Peças" e endpoints; `inception/domain-design/components.md` (components), External Dependencies; `inception/contract-design/contract-summary.md` (contract-summary), contratos 2 e 3 e "Endpoints existentes"; `team.md` (Deployment: RevenueCat sai) e `project.md` (Forbidden); o código do `runmind-app-flutter` (`pubspec.yaml` sem `in_app_purchase*`, `android/app/build.gradle.kts` com `minSdk = 28`, iOS 15.0 no `project.pbxproj`) e do `runmid-api` (`internal/subscription/adapters/handler.go` e `internal/promocode/adapters/handler.go`), conferidos em 27/dez/2026.

A U12 não cria recurso de nuvem. O servidor das compras é a U4 (Cloud Run, `runmid-api`); a U12 é o lado do aparelho e a configuração dos produtos nas lojas.

## Deployment

| Facet | Choice | Rationale |
|---|---|---|
| Modelo de execução | Telas, `PurchaseQueue` e `StoreGateway` no app Flutter | Unidade `ui` |
| Rede | Saída HTTPS para o `runmid-api` e o `chat-agent` (pelo `ApiClient` da U1) e para a loja do aparelho (StoreKit 2 / Play Billing, pelo plugin) | security-design |
| Armazenamento | Uma chave nova no armazenamento seguro da U1: `runmind_rejected_purchases_<sub>` (hash SHA-256, 7 dias); nada em `shared_preferences` | security-design, NFR2.14 |
| Ambientes | Sabor `staging` testa com testadores de sandbox (Apple) e de licença (Play); sabor `prod` vende de verdade | `team.md`, dois sabores |
| Configuração | Nenhuma chave nova em `env/*.json`: os IDs dos produtos são constantes no código, iguais nos dois sabores | NFR2.13; nenhum segredo de loja no app |
| Pacotes | `in_app_purchase`, `in_app_purchase_storekit` e `in_app_purchase_android` com versão exata (sem `^`) | NFR1.3; R-03 (ver "Versões fixadas") |
| IaC | Nenhuma no app; produtos e testadores criados à mão nos consoles | Sem API de console no fluxo do time |
| Tamanho | Não se aplica | — |

## Versões fixadas (NFR1.3; R-03)

| Item | Regra | Onde fica registrado |
|---|---|---|
| `in_app_purchase`, `_storekit`, `_android` | versão exata no `pubspec.yaml`; `pubspec.lock` versionado | commit da primeira tarefa de código da U12 |
| Google Play Billing Library | a que o `in_app_purchase_android` escolhido traz tem de ser a exigida pelo Play no dia do envio [assumption: a Billing 8 é a exigida desde ago/2026; conferir na página de prazos da Billing Library]. A 0.3.6+13 do cache traz a Billing 6.2.0 e não serve | mensagem do commit e `store/release-checklist.md` (U14) |
| Limites | `deployment_target` do `_storekit` ≤ iOS 15.0; `minSdk` do `_android` ≤ 28; restrição `flutter:` atendida | mensagem do commit |
| Proibidos | `purchases_flutter` (RevenueCat) fora do `pubspec.yaml` e do `pubspec.lock` | `check_secrets.sh` (U12) e `scan_binary.sh` (U14) |

## Configuração nas lojas

| Item | App Store Connect | Google Play Console |
|---|---|---|
| Produtos | grupo de assinatura único com `pro_monthly` (1 mês), `pro_semestral` (6 meses) e `pro_yearly` (1 ano) [assumption: um só grupo, para a troca de plano ser upgrade/downgrade] | assinaturas `pro_monthly`, `pro_semestral` e `pro_yearly`, cada uma com um plano básico de renovação automática do mesmo período [assumption] |
| Preço | definido pelo mantenedor no console; o app só mostra `ProductDetails.price` | igual |
| Textos | nome e descrição em PT-BR e EN | igual |
| Capacidade | In-App Purchase ligada no App ID dos dois bundles (não vai para o `.entitlements`) | permissão `com.android.vending.BILLING` entra pelo manifesto da Billing Library |
| Códigos promocionais | offer codes, resgatados por `presentCodeRedemptionSheet()` | códigos promocionais, resgatados por `play.google.com/redeem` |
| Testes | testadores de sandbox | testadores de licença e trilha de teste interno |
| Sabor `staging` | um registro de app próprio para `com.br.runmind.app.staging`, só interno, com os mesmos três IDs [assumption: a compra de teste num binário de release instalado pelo TestFlight exige o produto no bundle `staging`] | um app próprio para `com.br.runmind.app.staging`, só em teste interno, com os mesmos IDs [assumption: mesma razão] |
| Notificações ao servidor | URL das App Store Server Notifications V2 = `/api/v1/subscriptions/webhook/apple` do `runmid-api` (contrato 3, dono U4) | tópico Pub/Sub das notificações em tempo real (contrato 3, dono U4) |

## Infrastructure Services

| Service | Role | Configuration | Notes |
|---|---|---|---|
| `runmid-api` (Cloud Run) | validação da compra e tier | URL por sabor; 30 s (U1); `/verify` com 1 chamada + 3 repetições (1, 2, 4 s) | `POST /api/v1/subscriptions/verify` é novo (U4; ainda não existe no código); `GET /api/v1/subscriptions/user/me/tier` e `POST /api/v1/promo-codes/validate` já existem |
| `chat-agent` (Cloud Run, existente) | saldo de RunPoints | URL por sabor; 30 s | `GET /api/v1/mana/status` e `/mana/history?days=7`; não muda |
| App Store (StoreKit 2) | compra, restauração, gerenciar | pelo plugin; link fixo `https://apps.apple.com/account/subscriptions` | sem shared secret no app |
| Google Play Billing | compra, restauração, gerenciar | pelo plugin; link `play.google.com/store/account/subscriptions?package=<pacote instalado>` | compra não reconhecida em 3 dias é reembolsada pelo Play |
| Sentry (projeto da U1) | erros | `PurchaseFailure` com `productId`, plataforma, status e `code` | sem `transactionId`, `purchaseToken` nem código promocional (NFR8.3) |

## Shared Infrastructure

| Shared Resource | Owner Unit | Consumer Units | Access Boundary |
|---|---|---|---|
| Endpoint `/verify`, credenciais das lojas (chave de API da App Store, conta de serviço do Play) e tópico Pub/Sub | U4 | U12 | credenciais só no Google Cloud (Secret Manager do `runmid-api`); o app só chama `/verify` |
| Produtos nas lojas (`pro_monthly`, `pro_semestral`, `pro_yearly`) | U12 (IDs) e U14 (publicação dos registros) | U4 (valida pelos mesmos IDs) | criar ou renomear um ID muda as três unidades juntas |
| Chave `runmind_rejected_purchases_<sub>` | U12 | U13 (apaga na exclusão da conta) | só o `RejectedPurchasesStore` escreve; a U13 só pede a limpeza |
| `ApiClient` e projeto Sentry | U1 | U12 | pelas interfaces da U1 |
