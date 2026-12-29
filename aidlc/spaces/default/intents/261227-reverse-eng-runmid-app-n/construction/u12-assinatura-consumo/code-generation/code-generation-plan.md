# Plano de geração de código — U12 u12-assinatura-consumo

## Summary

- Builds: as abas Planos e Consumo do app Flutter: produtos da loja com compra nativa (`in_app_purchase`, StoreKit 2 / Play Billing 8), fila de compras desde a abertura do app validada no `/verify` da U4, tier só do servidor, restaurar, gerenciar, código promocional com "Resgatar na loja" e o saldo de RunPoints com gráfico de 7 dias, em camadas `data/` / `domain/` / `presentation/`, começando por uma fatia mínima de ponta a ponta em cada capacidade
- Touches: `../runmind-app-flutter` — cria `lib/features/subscription/` e `lib/features/consumption/`; ajusta `pubspec.yaml`/`pubspec.lock` (versões exatas), `scripts/check_secrets.sh`, `lib/core/providers.dart` (`secureKeyValueProvider`), `lib/core/observability/error_reporter.dart` (duas tags), `lib/app/startup.dart`, `lib/app/settings_shell.dart`, `lib/app/route_screens.dart`, `lib/core/l10n/arb/app_{pt,en}.arb`, `test/helpers/app_harness.dart` e `test/app/app_shell_test.dart`; nada em `ios/` nem em `android/`
- Tests: cerca de 142 testes — 111 de unidade da lógica (escritos antes, falhando primeiro), 27 de widget das telas (depois) e 4 de integração com loja e servidores simulados
- Adds: 1 elemento de dados que nada upstream pede: `StorePurchase.localId`; see Assumptions

Fontes: `functional-design/functional-spec.md`, `frontend-components.md` e `functional-design-questions.md` (Q1: "A. Resgate na loja"); `nfr-requirements/` (performance, security, tech-stack-decisions); `nfr-design/` (logical-components, performance-design, security-design); `infrastructure-design/` (infrastructure-specification, monitoring-design, cicd-pipeline); `inception/contract-design/contract-summary.md` (contrato 2, contrato 6, rotas `plans` e `consumption`, "Endpoints existentes", "Erros, tempos limite e repetição"); `inception/units-generation/unit-of-work.md` (U12) e `unit-of-work-story-map.md` (US9.1: U12 e U4); `inception/requirements-analysis/requirements.md` (FR9.1–FR9.7, NFR5, NFR6, NFR9, NFR10); `inception/user-stories/stories.md` (US9.1, AC9.1.1–AC9.1.7); o Testing Contract do time (no fim deste arquivo); `project.md` (camadas em todas as features do Flutter; walking skeleton em cada capacidade; referência visual "Runmind Android: fluxo de telas", W3, W4 e W5 sobre S6–S14).

Código conferido em 27/dez/2026, só leitura:
- `runmind-app-flutter`: `pubspec.yaml` e `pubspec.lock` (sem `in_app_purchase*`, sem `purchases_flutter`; `crypto` 3.0.7 só transitivo), `Makefile`, `scripts/check_secrets.sh`, `lib/main.dart`, `lib/app/{startup,settings_shell,route_screens,app_shell}.dart`, `lib/core/providers.dart`, `lib/core/network/{api_client,api_error}.dart`, `lib/core/storage/{secure_key_value,secure_store}.dart`, `lib/core/session/session.dart`, `lib/core/observability/error_reporter.dart`, `lib/core/routing/app_routes.dart`, `lib/core/config/build_config.dart` (`playPackage`), `lib/features/events/` (padrão de camadas da U10), `test/helpers/{app_harness,mock_server,fake_secure_store}.dart`, `test/app/app_shell_test.dart`, `android/settings.gradle.kts` (AGP 9.3.1);
- `runmid-api`: `internal/storepurchase/adapters/{dto,handler}.go` (códigos `INVALID_INPUT` 400, `INVALID_RECEIPT`, `PRODUCT_UNKNOWN`, `PURCHASE_OWNED_BY_OTHER_ACCOUNT` 422, `STORE_UNAVAILABLE` 503, `INTERNAL` 500), `internal/storepurchase/domain/catalog.go` (`pro_monthly`, `pro_semestral`, `pro_yearly` → tier `pro`), `internal/subscription/domain/{subscription,plan}.go` (`TierStatus`: `tier`, `status`, `interval`, `expiresAt`, `customerId`; grátis = `free`/`NO_SUBSCRIPTION`), `internal/promocode/adapters/handler.go` (`ValidateResponse` e os seis códigos `PROMO_CODE_*`);
- `runmid-chat-agent`: `internal/adapters/incoming/http/dto/chat_dto.go` e `handlers/chat_handler_with_tools.go` (`/mana/status` e `/mana/history` → `{days: [{date, manaCost}]}`);
- changelogs no pub.dev de `in_app_purchase` 3.3.2, `in_app_purchase_storekit` 0.4.17+1 e `in_app_purchase_android` 0.5.4/0.5.5.

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, em `main`, push direto (`team.md`). Commits no formato `tipo(u12-NN): descrição (IDs)`, só com `git add` de caminhos explícitos. **Nenhuma mudança no backend** (C-T1): o app consome `/verify`, `/user/me/tier`, `/promo-codes/validate` e `/mana/*` como estão. **RevenueCat:** não há `purchases_flutter` no `pubspec.yaml`, no `pubspec.lock` nem em `lib/`/`test/`; nada a remover no código (as menções em `.planning/`, `CLAUDE.md` e `.codemagic/` são documentos e ficam como estão); a Etapa 3 impede que ele volte. **iOS:** nenhuma etapa toca `ios/` (as mudanças não commitadas do usuário em `Podfile.lock`, `project.pbxproj`, `Info.plist`, `AppDelegate.swift`, `prod.xcscheme`, `AppFrameworkInfo.plist` e pastas `swiftpm/` ficam como estão). A capacidade In-App Purchase é ligada no App ID, no portal da Apple, e não entra no `.entitlements` (infrastructure-specification); ver "Pontos para o usuário decidir". **Android:** nenhuma mudança; a permissão `com.android.vending.BILLING` vem do manifesto da Billing Library.

## Estrutura das features

```
lib/features/subscription/
  subscription_providers.dart        composição: data/ → interfaces de domain/; PurchaseQueue e TierController no nível do app
  domain/
    plan_catalog.dart                PlanCatalog: os três productIds e o período de cada um; interval do tier → productId
    plan_product.dart                PlanProduct (freezed)
    user_tier.dart                   UserTier (freezed) com isPaid, isWebSubscription, activeProductId
    store_purchase.dart              StorePurchase, StorePurchaseStatus, StorePlatform (toString sem identificadores)
    verify_outcome.dart              VerifyOutcome (freezed, sealed)
    purchase_result.dart             PurchaseResult (freezed, sealed), o que as telas veem
    restore_result.dart              RestoreResult (enum)
    promo_discount.dart              PromoDiscount (freezed), PromoCodeError (enum)
    purchase_failure.dart            PurchaseFailure (freezed) e report() pelo ErrorReporter
    store_gateway.dart               interface StoreGateway (única fronteira com a loja)
    subscription_repository.dart     interface SubscriptionRepository
    rejected_purchases.dart          interface RejectedPurchases
    store_link_opener.dart           interface StoreLinkOpener
    purchase_queue.dart              PurchaseQueue (serviço do app)
    usecases/load_plans.dart
    usecases/verify_purchase.dart    1 chamada + 3 repetições (1, 2, 4 s) com espera injetada
    usecases/restore_purchases.dart  RestoreFlow
    usecases/validate_promo_code.dart
    usecases/redeem_promo_code.dart
    usecases/manage_subscription.dart
  data/
    subscription_dtos.dart           VerifyRequestDto, VerifyResponseDto, TierDto, PromoValidateDto (json_serializable)
    subscription_api.dart            SubscriptionApi: verify, tier, validatePromo pelo runmidApiProvider
    subscription_repository_impl.dart ApiSubscriptionRepository
    in_app_purchase_gateway.dart     InAppPurchaseStoreGateway: único arquivo que importa in_app_purchase*
    secure_rejected_purchases.dart   SecureRejectedPurchases sobre SecureKeyValue (SHA-256, 7 dias)
    store_link_launcher.dart         StoreLinkLauncher: launchUrl em modo externo
  presentation/
    tier_controller.dart             TierController (keepAlive, ligado à Session)
    plans_state.dart                 PlansState (freezed), PlansOperation, PlansBanner
    plans_controller.dart            PlansController (autoDispose)
    promo_code_state.dart            PromoCodeState (freezed)
    promo_code_controller.dart       PromoCodeController (autoDispose)
    plans_screen.dart                PlansScreen (W3)
    widgets/plan_card.dart
    widgets/promo_code_field.dart
    widgets/discount_banner.dart
    widgets/purchase_result_modal.dart  (W4)
    widgets/restore_purchases_button.dart
    widgets/manage_subscription_button.dart

lib/features/consumption/
  consumption_providers.dart
  domain/
    run_points_balance.dart          RunPointsBalance (freezed)
    daily_run_points.dart            DailyRunPoints (freezed)
    consumption_repository.dart      interface ConsumptionRepository
    usecases/read_balance.dart
    usecases/read_week_history.dart
  data/
    consumption_dtos.dart            BalanceDto, HistoryDto (json_serializable)
    consumption_api.dart             ConsumptionApi pelo chatAgentApiProvider
    consumption_repository_impl.dart ApiConsumptionRepository
  presentation/
    consumption_state.dart           ConsumptionState (freezed)
    consumption_controller.dart      ConsumptionController (autoDispose)
    consumption_screen.dart          ConsumptionScreen (W5)
    widgets/run_points_bar.dart
    widgets/run_points_week_chart.dart
```

Testes espelham em `test/features/subscription/{data,domain,presentation}/` e `test/features/consumption/{data,domain,presentation}/`. Domínio e controllers são testados com dublês (`mocktail`) das interfaces de `domain/`; `data/` é testada com o servidor dio simulado (`test/helpers/mock_server.dart`) e, no `InAppPurchaseStoreGateway`, com dublê `mocktail` do `InAppPurchase` recebido por construtor. Um `FakeStoreGateway` novo em `test/helpers/fake_store_gateway.dart` serve às telas, ao `AppHarness` e à integração.

## Elementos de dados

Todos em memória, menos a lista de recusadas, que vai para o armazenamento seguro (NFR2.14). Nada em `shared_preferences` (security-design, correção do frontend-components). Nenhum dado de compra em `env/*.json` (infrastructure-specification).

- **`PlanCatalog`** (`domain/plan_catalog.dart`, constantes; functional-spec "Peças", catalog.go): `proMonthly = 'pro_monthly'`, `proSemestral = 'pro_semestral'`, `proYearly = 'pro_yearly'`; `PlanPeriod` (enum `monthly`, `semestral`, `yearly`) por productId; `productIdForInterval(String?)` (`monthly`/`semestral`/`yearly` do tier → productId), para marcar "Seu plano" (Fluxo 1.4).
- **`PlanProduct`** (freezed; Fluxo 1.3, FR9.1): `productId` (`String`), `title` (`String`), `price` (`String`, o `ProductDetails.price` da loja sem formatar de novo, tech-stack-decisions), `period` (`PlanPeriod`).
- **`UserTier`** (freezed; contrato 2, `TierStatus` do `runmid-api`, FR9.3): `tier` (`String`, `free` ou `pro`), `status` (`String`, `ACTIVE`, `CANCELED`, `EXPIRED`, `BILLING_ISSUE`, `REVOKED`, `NO_SUBSCRIPTION`), `interval` (`String?`), `expiresAt` (`DateTime?`), `customerId` (`String?`, vazio vira `null`). Derivados: `isPaid` (`tier != 'free'`), `isWebSubscription` (`isPaid && customerId != null`, caso de borda "Tier pago pelo Stripe da web"), `activeProductId` (`PlanCatalog.productIdForInterval(interval)` quando `isPaid`). Só em memória, no `TierController` (NFR2.12).
- **`StorePurchase`** (`domain/store_purchase.dart`, classe imutável escrita à mão; contrato 2, functional-spec Fluxo 2): `localId` (`String`, ver Assumptions), `productId` (`String`), `transactionId` (`String?`: iOS `purchaseID` do StoreKit 2; Android `orderId`), `purchaseToken` (`String?`, só Android: `serverVerificationData`), `platform` (`StorePlatform` `ios`/`android`), `status` (`StorePurchaseStatus` `pending`, `purchased`, `restored`, `canceled`, `error`), `needsCompletion` (`bool`, o `pendingCompletePurchase` do plugin). `toString()` devolve só `productId`, `platform` e `status` (NFR8.3); nunca é freezed, para não gerar um `toString` com o token.
- **`VerifyOutcome`** (freezed, sealed; contrato 2, performance-design "Quando concluir na loja"): `active(String tier)`, `pending()`, `expiredOrRevoked(String status)`, `rejected(String code)` (422: `INVALID_RECEIPT`, `PRODUCT_UNKNOWN`, `PURCHASE_OWNED_BY_OTHER_ACCOUNT`), `badRequest()` (400 `INVALID_INPUT`), `notValidated(ApiError error)` (503, 5xx, tempo esgotado, sem rede, depois das repetições), `sessionGone()` (`unauthorized`/`upgradeRequired`, que a U1 trata).
- **`PurchaseResult`** (freezed, sealed; frontend-components `PurchaseResultModal`, NFR4.10): `success`, `pending`, `expiredOrRevoked`, `ownedByOtherAccount`, `rejected(String code)`, `notValidated(String localId)`, `storeError`. Só com o `productId`; nunca o `transactionId` nem o token.
- **`RestoreResult`** (enum; Fluxo 3.3): `success`, `ownedByOtherAccount`, `failed`, `pending`, `none`, nessa ordem de prioridade.
- **`PromoDiscount`** (freezed; Fluxo 5.4, `ValidateResponse`): `code` (`String`), `discountType` (`percent`/`fixed`), `discountValue` (`int`), `duration` (`once`/`repeating`/`forever`), `description` (`String?`). **`PromoCodeError`** (enum; Fluxo 5.3 e 5.5, NFR2.15): `notFound`, `inactive`, `expired`, `exhausted`, `tierMismatch`, `alreadyRedeemed`, `invalidFormat`, `unavailable`.
- **`PurchaseFailure`** (freezed; security-design "Sentry sem identificadores de compra", NFR8.3): `code` (`String`: `INVALID_RECEIPT`, `PRODUCT_UNKNOWN`, `PURCHASE_OWNED_BY_OTHER_ACCOUNT`, `STORE_UNAVAILABLE`, `STORE_ERROR`, `INVALID_INPUT`, `NOT_VALIDATED`, `PROMO_UNAVAILABLE`), `productId` (`String?`), `platform` (`StorePlatform`), `httpStatus` (`int?`). Vai ao Sentry por `ErrorReporter.reportFailure('purchase.failed', tags: {failure.code, failure.product, failure.platform, failure.status})`.
- **Lista de recusadas** (`data/secure_rejected_purchases.dart`; security-design, NFR2.14, NFR4.9): chave `runmind_rejected_purchases_<sub>` no `SecureKeyValue` da U1; valor JSON `[{tokenHash, rejectedAt}]`, com `tokenHash` = SHA-256 hex do `purchaseToken` e `rejectedAt` em ISO-8601 UTC; item com mais de 7 dias sai a cada leitura (relógio injetado).
- **`PlansState`** (freezed; functional-spec "Tela Planos", performance-design): `loading`; `ready(List<PlanProduct> products, UserTier? tier, bool tierFailed, PlansOperation operation, PlansBanner? banner, PurchaseResult? result)`; `unavailable`. **`PlansOperation`** (enum): `none`, `purchasing`, `restoring`, `validatingCode` (NFR4.10). **`PlansBanner`** (enum): `tierFailed`, `storeOpenFailed`.
- **`PromoCodeState`** (freezed; frontend-components `PromoCodeController`): `text` (`String`, o que o corredor digitou, mantido), `validating` (`bool`), `error` (`PromoCodeError?`), `discount` (`PromoDiscount?`).
- **`RunPointsBalance`** (freezed; contract-summary "Endpoints existentes", Fluxo 6.2): `current` (`int`, de `currentMana`), `max` (`int`, de `maxMana`), `resetAt` (`DateTime`, de `nextResetAt`). `periodType`, `periodStart` e `tier` da resposta são ignorados.
- **`DailyRunPoints`** (freezed; Fluxo 6.3): `date` (`DateTime`, de `date` `yyyy-MM-dd`), `spent` (`int`, de `manaCost`).
- **`ConsumptionState`** (freezed; performance-design "Estados sem beco"): `balance` (`AsyncValue<RunPointsBalance>`) e `history` (`AsyncValue<List<DailyRunPoints>>`), separados.
- **DTOs** (`data/subscription_dtos.dart`, `data/consumption_dtos.dart`, json_serializable, campos desconhecidos ignorados, contrato "Mudanças que acrescentam"): `VerifyRequestDto` (`platform`, `kind` `purchase`/`restore`, `productId`, `transactionId`, `purchaseToken` só no Android), `VerifyResponseDto` (`transactionId`, `tier`, `status`, `expiresAt`), `TierDto` (os cinco campos do `TierStatus`), `PromoValidateRequestDto` (`code`, `tier: "pro"`), `PromoValidateResponseDto` (`valid`, `code`, `description`, `discountType`, `discountValue`, `duration`), `BalanceDto` (`currentMana`, `maxMana`, `nextResetAt`), `HistoryDto` (`days: [{date, manaCost}]`).

## Etapas

### Prontidão, pacotes e mudanças compartilhadas

- [x] **Etapa 1 — Prontidão dos testes.** No `runmind-app-flutter`, rodar `make codegen` e o comando de prontidão de `unit-test-instructions.md` (`flutter test test/core/runner_ready_test.dart`) e anotar que executa. Conferir e anotar no diário que as peças da U10 de que a U12 depende estão na árvore: `ApiClient.get/post(..., cancel:)`, `callerCancelReason`, `ErrorReporter.reportFailure` e as tags `failure.*`. Sem commit. (Testing Contract: runner verificado antes do primeiro teste)
- [x] **Etapa 2 — Pacotes de compra com versão exata** (performance-design e infrastructure-specification, "Versões fixadas"; R-03). No `pubspec.yaml`, sem `^`: `in_app_purchase: 3.3.2`, `in_app_purchase_storekit: 0.4.17+1`, `in_app_purchase_android: 0.5.4` (Google Play Billing Library 8.0.0, pelo changelog; a 0.5.5 já traz a Billing 9 e fica de fora) e `crypto: 3.0.7` (a versão que já está no `pubspec.lock` como transitiva; security-design, SHA-256). Esses pacotes pedem Flutter ≥ 3.44 e Dart ≥ 3.12; o Flutter local é 3.50 / Dart 3.14, e o plano sobe o `environment` do `pubspec.yaml` para `sdk: ^3.12.0` e `flutter: ">=3.44.0"` (ver "Pontos para o usuário decidir", item 1). Atualizar o comentário de dependências do `pubspec.yaml`. Rodar `flutter pub get` e conferir no cache do pub, anotando no commit: `deployment_target`/plataforma iOS do `in_app_purchase_storekit` ≤ iOS 15.0; `minSdk` do `in_app_purchase_android` ≤ 28; versão da Billing Library no `build.gradle` do `in_app_purchase_android` = 8.0.0; restrição `flutter:` dos três atendida; `purchases_flutter` ausente do `pubspec.lock`. Se alguma conferência falhar, parar e avisar (não trocar de versão por conta própria). Commit só de `pubspec.yaml` e `pubspec.lock`: `build(u12-02): pin in_app_purchase 3.3.2, storekit 0.4.17+1, android 0.5.4 (Billing 8.0.0) and crypto 3.0.7 (NFR1.3, NFR2.13)`. Nenhum `pod install` nem build iOS nesta etapa. (NFR1.3, NFR2.13)
- [x] **Etapa 3 — `check_secrets.sh` com os padrões do RevenueCat** (cicd-pipeline, etapa 4; security-design). Duas checagens novas: chave pública do RevenueCat (`(appl|goog)_[A-Za-z0-9]{20,}`) nos arquivos versionados, pela função `check` que já existe; e `purchases_flutter` procurado **só** em `pubspec.yaml` e `pubspec.lock` (os documentos de `.planning/` e o `CLAUDE.md` citam o nome e não podem disparar a checagem). Conferido em 27/dez/2026: nenhum arquivo versionado casa com o padrão de chave. `make secrets` verde. Commit `build(u12-03): reject RevenueCat keys and purchases_flutter in the secrets check (NFR2.13)`. (NFR2.13)
- [x] **Etapa 4 — Ajustes no `core`** (logical-components "Recursos compartilhados"; security-design NFR8.3). Teste antes (4), em `test/core/observability/error_reporter_purchase_failure_test.dart`: as tags `failure.product` e `failure.platform` passam pelo `beforeSend`; um `PurchaseFailure` relatado com `transactionId` `2000000123456789`, `purchaseToken` `tok-SEGREDO-TESTE` e código promocional `PROMO-TESTE` nas proximidades não leva nenhum dos três ao evento entregue; tag fora da lista continua sumindo; sem DSN não faz nada. Depois:
  - `lib/core/observability/error_reporter.dart`: `_allowedTags` ganha só `failure.product` e `failure.platform`; o `scrub` fica igual;
  - `lib/core/providers.dart`: `secureKeyValueProvider` (`@Riverpod(keepAlive: true)`, `_startupOnly`), sobrescrito em `startApp` com o `secureStorage` que ele já recebe, para o `SecureRejectedPurchases` usar o mesmo armazenamento seguro da U1 (NFR2.1);
  - o `test/core/observability/error_reporter_test.dart` e o `error_reporter_failure_test.dart` continuam verdes.

  Commits RED/GREEN. (NFR8.3, NFR2.1, NFR2.14)

Cada etapa de lógica abaixo tem dois commits: `test(u12-NN): add failing tests … (RED)`, com a saída do `flutter test` falhando anotada no diário, e `feat(u12-NN): … (GREEN)`.

### Fatia mínima de ponta a ponta — compra (walking skeleton da capacidade)

- [x] **Etapa 5 — Abrir Planos, ver os preços da loja e comprar um plano.** A menor fatia que liga Configurações → aba Planos → `PlansController` → `StoreGateway` + `/user/me/tier` → cartões com o preço da loja → tocar → folha da loja → `purchaseStream` → `PurchaseQueue` → `POST /api/v1/subscriptions/verify` 200 `active` → `completePurchase` → releitura do tier → modal W4, antes do detalhe (`project.md`, Mandated). Cria, já nas camadas finais e com o caminho feliz:
  - `domain/`: `plan_catalog.dart`, `plan_product.dart`, `user_tier.dart`, `store_purchase.dart`, `verify_outcome.dart`, `purchase_result.dart`, `store_gateway.dart` (`abstract interface class StoreGateway { Stream<List<StorePurchase>> get purchases; Future<List<PlanProduct>> products(Set<String> ids); Future<bool> buy(String productId); Future<void> restore(); Future<List<StorePurchase>> unfinished(); Future<void> complete(StorePurchase p); Future<void> presentCodeRedemption(); Future<bool> showManageSubscriptions(); StorePlatform get platform; }`), `subscription_repository.dart`, `purchase_queue.dart` (só `active` → concluir, reler o tier, emitir `success`), `usecases/load_plans.dart`, `usecases/verify_purchase.dart` (uma chamada);
  - `data/`: `subscription_dtos.dart`, `subscription_api.dart` (`verify` e `tier`), `subscription_repository_impl.dart`, `in_app_purchase_gateway.dart` (produtos, compra, fluxo e conclusão);
  - `presentation/`: `tier_controller.dart`, `plans_state.dart`, `plans_controller.dart` (`loading` → `ready`), `plans_screen.dart` mínima (esqueleto, três `PlanCard` com título e preço, modal de sucesso);
  - `subscription_providers.dart` (`storeGatewayProvider` keepAlive com `InAppPurchaseStoreGateway`, `purchaseQueueProvider` keepAlive com `ref.onDispose(queue.dispose)`);
  - `lib/app/startup.dart`: depois de montar o `container`, `container.read(purchaseQueueProvider).start()` antes de devolver o `StartedApp`, ou seja, antes do `runApp` do app e de qualquer tela (NFR4.6, performance-design "Fila de compras desde a abertura");
  - `lib/app/settings_shell.dart`: recebe `Map<AppRoute, WidgetBuilder> content` (padrão vazio), e cada aba sem conteúdo continua em "Em breve"; `lib/app/route_screens.dart` passa `AppRoute.plans: PlansScreen` (e, na Etapa 14, `AppRoute.consumption: ConsumptionScreen`), sem que a casca da U1 importe a tela da U12 (contrato 6, "uma unidade navega pelo nome da rota").

  Testes de unidade, antes (3): `InAppPurchaseStoreGateway.products` devolve `PlanProduct` com o `price` da loja para `pro_monthly`; `PurchaseQueue` com 200 `active` chama `complete` uma vez e só depois disso emite `success`; `PlansController` sai de `loading` para `ready` com os produtos e o tier. Depois da tela, teste de integração (1) em `test/integration/u12_subscription_test.dart` com o `AppHarness`: corredor com sessão abre Configurações → Planos, vê os três preços do `FakeStoreGateway`, toca em `plans_card_pro_monthly`, o dublê entrega a compra, o `runmid-api` simulado responde 200 `active` ao `/verify` e depois `pro`/`ACTIVE`/`monthly` ao tier, e o modal W4 aparece com o cartão marcado "Seu plano".

  Ajustes de teste da U1 que esta etapa exige:
  - `test/helpers/fake_store_gateway.dart` (novo): `FakeStoreGateway` com produtos configuráveis, `StreamController` de compras, contadores de `buy`, `restore`, `complete`, `presentCodeRedemption` e `showManageSubscriptions`;
  - `test/helpers/app_harness.dart`: `final FakeStoreGateway storeGateway`, sempre somado aos `overrides` (`storeGatewayProvider.overrideWithValue(storeGateway)`), para nenhum teste chamar o plugin de verdade;
  - `test/app/app_shell_test.dart`, teste das quatro abas: a passagem pelas abas Planos e Consumo até Conta passa a montar as telas da U12; o teste registra no `harness.runmid` o `GET /api/v1/subscriptions/user/me/tier` (`free`) e no `harness.chat` os `GET /api/v1/mana/status` e `/mana/history` e continua conferindo "Em breve" na aba Conta. Os testes de EN e de fonte em 200% só mudam se abrirem essas abas.

  Rastreia AC9.1.1, AC9.1.2, FR9.1–FR9.3, NFR4.6.

### Lógica da compra, com teste escrito antes (falha primeiro, passa depois)

- [x] **Etapa 6 — Modelos, DTOs, `SubscriptionApi` e `ApiSubscriptionRepository` completos** (`domain/` e `data/`). `SubscriptionApi`: `verify(VerifyRequestDto, {CancelToken? cancel})` → `POST /api/v1/subscriptions/verify`; `tier()` → `GET /api/v1/subscriptions/user/me/tier`; `validatePromo(String code)` → `POST /api/v1/promo-codes/validate` com `{code, tier: "pro"}`; todos pelo `runmidApiProvider` (30 s e `CancelToken` da sessão da U1). `ApiSubscriptionRepository` converte DTO em domínio; o `purchaseToken` só entra no corpo no Android; `customerId` vazio vira `null`. Testes antes (17):
  - `test/features/subscription/domain/user_tier_test.dart` (5): `free`/`NO_SUBSCRIPTION` não é pago; `pro`/`ACTIVE` é pago; `interval` `semestral` → `activeProductId` `pro_semestral`; `customerId` preenchido → `isWebSubscription`; `customerId` vazio no tier das lojas → não é web;
  - `test/features/subscription/data/subscription_api_test.dart` (7): corpo iOS sem `purchaseToken`; corpo Android com `purchaseToken`; 200 lido em `VerifyResponseDto`; 422 com `code` → `ApiError.invalid(code: 'PURCHASE_OWNED_BY_OTHER_ACCOUNT')`; 503 → `server(503)`; tier com campos a mais é lido sem falhar; promo manda `{code, tier: "pro"}` e lê os seis campos;
  - `test/features/subscription/data/subscription_repository_impl_test.dart` (5): `verify` devolve `transactionId`/`tier`/`status`; `tier` devolve `UserTier`; corpo do tier ilegível → `invalid(invalid_response)`; `Err` do `ApiClient` passa adiante sem mudar; `validatePromo` 404 `PROMO_CODE_NOT_FOUND` passa o `code` adiante.

  Rastreia AC9.1.1, AC9.1.2, FR9.2, FR9.3, FR9.6, NFR2.11, NFR2.12.
- [x] **Etapa 7 — `InAppPurchaseStoreGateway` completo** (`data/in_app_purchase_gateway.dart`; tech-stack-decisions "Fronteira com a loja"). Recebe `InAppPurchase` e a plataforma por construtor (padrão: `InAppPurchase.instance` e `defaultTargetPlatform`). Regras:
  - `products`: `isAvailable()` falso ou erro → lista vazia; `queryProductDetails(ids)`; produto não devolvido some (caso de borda); no Android, a loja devolve um `ProductDetails` por plano básico e por oferta (README do `in_app_purchase` 3.3.2), e o gateway fica com um por `productId`, o do plano básico (sem `offerId`);
  - `buy`: `buyNonConsumable(PurchaseParam(productDetails: …))` com o `ProductDetails` guardado da última consulta;
  - `purchases`: mapeia `PurchaseDetails` em `StorePurchase` (iOS: `transactionId` = `purchaseID`, sem token; Android: `transactionId` = `purchaseID` (orderId), `purchaseToken` = `verificationData.serverVerificationData`), guardando o `PurchaseDetails` num mapa interno por `localId`;
  - `unfinished`: no Android, `InAppPurchaseAndroidPlatformAddition.queryPastPurchases()` e só as com `pendingCompletePurchase` (o Play não reentrega sozinho uma compra não reconhecida); no iOS, lista vazia (o StoreKit 2 reentrega as transações não concluídas no fluxo);
  - `complete`: chama `completePurchase` só se `pendingCompletePurchase`, e tira o item do mapa;
  - `restore`: `restorePurchases()`;
  - `presentCodeRedemption`: `InAppPurchaseStoreKitPlatformAddition.presentCodeRedemptionSheet()` (iOS);
  - `showManageSubscriptions`: `InAppPurchaseStoreKitPlatformAddition.showManageSubscriptions()` (iOS 15+, a partir do `in_app_purchase_storekit` 0.4.14); exceção → `false`.

  Testes antes (7), em `test/features/subscription/data/in_app_purchase_gateway_test.dart`: loja indisponível → lista vazia; produto ausente some e no Android fica só o plano básico; compra Android vira `StorePurchase` com `transactionId` e `purchaseToken`, e iOS sem token; `complete` não chama o plugin quando `pendingCompletePurchase` é falso; `buy` usa o `ProductDetails` do `productId`; `unfinished` no Android traz só as não reconhecidas; `StorePurchase.toString()` não contém `transactionId` nem token. (AC9.1.1, FR9.1, NFR2.11, NFR8.3)
- [x] **Etapa 8 — `SecureRejectedPurchases`** (`data/secure_rejected_purchases.dart`, implementa `RejectedPurchases`; security-design "Lista de recusadas"). `contains(sub, token)`, `add(sub, token)`, `remove(sub, token)`; SHA-256 com `crypto`; relógio injetado; leitura que falha → lista vazia (logical-components: o servidor responde 422 de novo). Testes antes (6), em `test/features/subscription/data/secure_rejected_purchases_test.dart`, contra o `FakeSecureStore`: guarda e acha pelo hash; o valor gravado não contém o token; chave por `sub` (outro corredor não vê); item com 7 dias e 1 minuto sai na leitura; leitura que lança → `contains` falso; `remove` tira só aquele hash. (NFR2.14, NFR4.9)
- [x] **Etapa 9 — `VerifyPurchase` com repetição** (`domain/usecases/verify_purchase.dart`; performance-design "Repetição do `/verify`", NFR4.7). Uma chamada e até 3 repetições com 1 s, 2 s e 4 s de espera, por uma função de espera injetada; repete só em `server(503)`, `timeout` e `noConnection`; converte a resposta em `VerifyOutcome`; `server(5xx ≠ 503)` não repete. Testes antes (7), em `test/features/subscription/domain/verify_purchase_test.dart`, com `fake_async`: 200 `active` → `active`; 200 `pending`, `expired` e `revoked` → o resultado certo; 422 de cada código → `rejected(code)` com 1 chamada; 503, 503, 503, 503 → 4 chamadas, 7 s de espera e `notValidated`; tempo esgotado e depois 200 → 2 chamadas e `active`; 500 → 1 chamada e `notValidated`; 400 → `badRequest` com 1 chamada. (NFR4.7, AC9.1.4)
- [x] **Etapa 10 — `PurchaseQueue` completa** (`domain/purchase_queue.dart`; performance-design "Fila de compras desde a abertura" e "Quando concluir na loja"; security-design). Serviço do app, criado pelo provider keepAlive. Regras:
  - `start()`: assina `StoreGateway.purchases` e pede `unfinished()`; sem sessão, guarda em memória e não conclui nada; quando a `Session` publica `Authenticated`, processa o que guardou; em `SessionEnded`, para, cancela as chamadas em curso pelo `CancelToken` próprio e não conclui nada (NFR2.6);
  - uma compra por vez, em ordem de chegada; uma compra com o mesmo `localId` ou `transactionId` já em validação não entra de novo;
  - loja `pending` → emite `pending`, não vai ao `/verify`, não conclui (NFR4.8); `canceled`/`error` → conclui só se `needsCompletion` (nada foi cobrado) e emite `storeError` só para `error`;
  - Android com token na lista de recusadas → passa em silêncio (NFR4.9);
  - Android sem `transactionId` (orderId ausente) → não vai ao `/verify`, fica aberta e relata `PurchaseFailure(code: 'INVALID_INPUT')` [ver "Pontos para o usuário decidir", item 5];
  - `/verify` pelo `VerifyPurchase` com `kind: purchase` (ou `restore` para `restored`): `active` → `complete`, relê o tier uma vez (`TierController.refresh`) e só então emite `success` (NFR9.7); `expiredOrRevoked` → `complete`, relê o tier, emite `expiredOrRevoked`; `pending` → não conclui, emite `pending`; `rejected` → iOS `complete`, Android `RejectedPurchases.add` e sem `complete`, emite `ownedByOtherAccount` ou `rejected(code)` e relata `PurchaseFailure`; `badRequest`/`notValidated` → não conclui, guarda a compra para `retry`, emite `notValidated(localId)` e relata; `sessionGone` → não conclui e não emite;
  - `retry(localId)`: manda a mesma compra de novo, uma vez; no Android, depois de um 422, tira o hash da lista só se o novo `/verify` der 200 (performance-design);
  - `results` (`Stream<PurchaseResult>`) e `takeUnseen()` (o último resultado ainda não visto, para a faixa ao voltar à tela, NFR4.10).

  Testes antes (16), com dublês de `StoreGateway`, `SubscriptionRepository`, `RejectedPurchases` e da releitura do tier:
  - `test/features/subscription/domain/purchase_queue_completion_test.dart` (8): `active` conclui e relê o tier uma vez antes de emitir `success`; `expired`/`revoked` concluem; loja `pending` não vai ao `/verify` nem conclui; 200 `pending` não conclui; 422 no iOS conclui; 422 no Android não conclui e grava o hash; `notValidated` não conclui e emite com o `localId`; a mesma compra entregue duas vezes vai uma vez ao `/verify`;
  - `test/features/subscription/domain/purchase_queue_lifecycle_test.dart` (8): compra emitida logo no `start()` chega ao `/verify` sem abrir Planos; sem sessão guarda e processa quando a sessão fica `Authenticated`; `SessionEnded` durante a validação cancela e não conclui; token Android recusado é ignorado em silêncio na abertura seguinte (sem `/verify` nem resultado); `unfinished()` do Android entra na fila no `start()`; `retry` depois de 422 Android tira o hash só com 200; `takeUnseen` devolve o resultado uma vez; `canceled` com `needsCompletion` conclui e não emite.

  Rastreia AC9.1.1, AC9.1.2, AC9.1.4, NFR4.5–NFR4.9, NFR9.7, NFR2.11, NFR2.12, NFR8.3.
- [x] **Etapa 11 — `RestorePurchases`** (`domain/usecases/restore_purchases.dart`, o `RestoreFlow`; Fluxo 3, contrato 2). `PurchaseQueue.restore()` junta os resultados das compras `restored` que chegam depois de `StoreGateway.restore()`: espera o `Future` da loja e mais uma janela de calma de 2 s sem nova compra restaurada [ver "Pontos para o usuário decidir", item 4], e espera cada compra coletada terminar no `/verify`. `RestorePurchases.call()` aplica a prioridade do Fluxo 3.3 (`success` > `ownedByOtherAccount` > `failed` > `pending` > `none`); loja que lança → `failed`; uma segunda chamada com uma restauração em curso devolve o mesmo `Future` (Fluxo 3.4). Sem restauração automática no primeiro login (ADR-008). Testes antes (8), em `test/features/subscription/domain/restore_purchases_test.dart`: um `active` → `success`; `active` e `PURCHASE_OWNED_BY_OTHER_ACCOUNT` juntos → `success`; só outra conta → `ownedByOtherAccount`; uma sem resposta depois das repetições → `failed`; loja que lança → `failed`; só `pending` → `pending`; nada devolvido, ou só `expired`/`revoked`/outro 422 → `none` (um teste com os três casos); segundo toque durante a restauração → uma chamada à loja. (AC9.1.3, FR9.4, NFR4.10)
- [x] **Etapa 12 — Código promocional e "Gerenciar assinatura"** (`domain/usecases/`; Fluxos 4 e 5; NFR2.15, NFR2.16).
  - `ValidatePromoCode.call(String raw)`: `trim`, depois `^[A-Za-z0-9_-]{1,64}$`; fora disso → `invalidFormat` sem chamar o servidor; os seis `PROMO_CODE_*` → o `PromoCodeError` de cada um; `INVALID_INPUT`, `code` desconhecido, rede, tempo esgotado ou 5xx → `unavailable` e `PurchaseFailure(code: 'PROMO_UNAVAILABLE')` sem o código; `unauthorized` segue a U1; `valid: true` → `PromoDiscount`;
  - `RedeemPromoCode.call(String code)`: iOS → `StoreGateway.presentCodeRedemption()`; Android → `StoreLinkOpener.open(Uri.https('play.google.com', '/redeem', {'code': code}))`; o que a loja resgatar volta como compra pela fila;
  - `ManageSubscription.call(UserTier tier)` → `ManageOutcome` (`opened`, `webOnly`, `failed`): `isWebSubscription` → `webOnly`, nada abre; iOS → `showManageSubscriptions()` e, se falhar, `https://apps.apple.com/account/subscriptions`; Android → `Uri.https('play.google.com', '/store/account/subscriptions', {'package': BuildConfig.playPackage})` (o pacote do sabor: `com.br.runmind.app.staging` no `staging`);
  - `data/store_link_launcher.dart`: `launchUrl(uri, mode: LaunchMode.externalApplication)`, nunca `canLaunchUrl`, função de abrir por construtor, exceção → `false` (como o `RegistrationLauncher` da U10).

  Testes antes (12):
  - `test/features/subscription/domain/validate_promo_code_test.dart` (6): espaços nas pontas removidos antes de enviar; espaço no meio, `&`, `/` e 65 caracteres → `invalidFormat` sem chamada; cada um dos seis códigos vira a mensagem certa; código desconhecido e 500 → `unavailable`; o relato de `unavailable` não contém o código; válido → `PromoDiscount`;
  - `test/features/subscription/domain/store_links_test.dart` (6): resgate Android com `A B&C`… recusado antes, e com `PROMO_1` monta `https://play.google.com/redeem?code=PROMO_1`; resgate iOS chama a folha e não abre URL; gerenciar Android usa o pacote `.staging`; gerenciar iOS usa `showManageSubscriptions` e cai na URL fixa quando ele falha; tier do Stripe → `webOnly` sem abrir nada; `StoreLinkLauncher` abre com `LaunchMode.externalApplication` e devolve `false` na exceção.

  Rastreia AC9.1.5, AC9.1.6, FR9.5, FR9.6, NFR2.15, NFR2.16, NFR8.3.
- [x] **Etapa 13 — Controllers da tela Planos** (`presentation/`; functional-spec "Tela Planos"; performance-design "Tela Planos" e "Leituras do tier").
  - `TierController` (`@Riverpod(keepAlive: true)`, `AsyncValue<UserTier>`): lê o tier com a sessão `Authenticated`; em `SessionEnded` volta a `loading` e solta o valor (NFR2.12); `refresh()` com uma busca por vez;
  - `PlansController` (autoDispose): estado inicial `loading` no primeiro quadro; `LoadPlans` pede `products` e o tier juntos (`Future.wait`); loja sem produtos ou que falha → `unavailable`; tier que falha → `ready` com `tierFailed`; `buy`, `restore` e `applyCode` só rodam com `operation == none` (segundo toque não faz nada) e com tier pago `buy` não faz nada [ver "Pontos para o usuário decidir", item 2]; escuta `PurchaseQueue.results` e, ao montar, `takeUnseen()`; ao abrir Planos pede `unfinished()` de novo (Fluxo 2.4); `manage()` marca que saiu para a loja e, no primeiro `AppLifecycleState.resumed` (`AppLifecycleListener`), relê o tier uma vez; `openFailed` → `banner: storeOpenFailed`; `retry(localId)` repassa à fila;
  - `PromoCodeController` (autoDispose): guarda o texto, valida pelo `ValidatePromoCode`, mantém o texto em qualquer erro, `redeem()` pelo `RedeemPromoCode`.

  Testes antes (20):
  - `test/features/subscription/presentation/tier_controller_test.dart` (5): lê com sessão; `SessionEnded` → `loading` sem valor; `refresh` duplo → 1 chamada; erro → `AsyncError`; sem sessão não chama o servidor;
  - `test/features/subscription/presentation/plans_controller_test.dart` (9): `loading` no início; produtos e tier começam antes de qualquer um terminar; `ready` com os produtos; loja vazia → `unavailable`; tier com falha → `ready` com `tierFailed`; dois `buy` seguidos → 1 chamada à loja; resultado da fila vira `result` do estado; voltar de "Gerenciar" relê o tier uma vez; com tier pago, `buy` não chama a loja;
  - `test/features/subscription/presentation/promo_code_controller_test.dart` (6): erro mantém o texto; cada `PromoCodeError` chega ao estado; válido põe o `discount`; durante a validação o `PlansController` fica em `validatingCode` e bloqueia compra e restauração; `redeem` chama o usecase com o código validado; formato inválido não chama o servidor.

  Rastreia AC9.1.1–AC9.1.6, NFR4.10, NFR4.11, NFR9.6, NFR9.7, NFR2.12.

### Fatia mínima de ponta a ponta — Consumo (walking skeleton da capacidade)

- [x] **Etapa 14 — Abrir Consumo e ver "62 de 100".** A menor fatia que liga Configurações → aba Consumo → `ConsumptionController` → `GET /api/v1/mana/status` no `chat-agent` → barra e texto, antes do gráfico (`project.md`, Mandated). Cria `domain/run_points_balance.dart`, `domain/consumption_repository.dart`, `domain/usecases/read_balance.dart`, `data/consumption_dtos.dart` (`BalanceDto`), `data/consumption_api.dart` (`status()` pelo `chatAgentApiProvider`), `data/consumption_repository_impl.dart`, `presentation/consumption_state.dart`, `presentation/consumption_controller.dart` (saldo), `presentation/consumption_screen.dart` mínima, `consumption_providers.dart` e a entrada `AppRoute.consumption: ConsumptionScreen` no mapa da `SettingsShell` em `route_screens.dart`. Testes de unidade, antes (2): `ApiConsumptionRepository` converte `{currentMana: 62, maxMana: 100, nextResetAt}` em `RunPointsBalance`; `ConsumptionController` sai de `loading` para o saldo. Depois da tela, teste de integração (1) em `test/integration/u12_consumption_test.dart`: abrir Configurações → Consumo e ver "62 de 100" com o `chat-agent` simulado. Rastreia AC9.1.7, FR9.7.
- [x] **Etapa 15 — Consumo completo** (`consumption/`; Fluxo 6, performance-design "Estados sem beco"). `ConsumptionApi.history(days: 7)` → `GET /api/v1/mana/history?days=7` → `List<DailyRunPoints>` em ordem de data; `ReadWeekHistory`; o controller pede saldo e histórico juntos, com estados separados; `retryBalance()` e `retryHistory()`; um `CancelToken` por controller com `ref.onDispose(token.cancel)`; falha relatada só com variante e status (sem saldo, NFR8.3). Testes antes (9):
  - `test/features/consumption/data/consumption_api_test.dart` (5): status lido; histórico com 7 dias; `maxMana: 0` → `max` 0 sem erro; `periodType`, `periodStart`, `tier` e campos a mais ignorados; corpo ilegível → `invalid(invalid_response)`;
  - `test/features/consumption/presentation/consumption_controller_test.dart` (4, somados ao da Etapa 14): saldo e histórico começam juntos; histórico falha e o saldo fica; saldo falha → erro do saldo; `retryHistory` refaz só o histórico.

  Rastreia AC9.1.7, FR9.7, NFR4.11, NFR8.3.

### Telas, com teste de widget depois

- [x] **Etapa 16 — Textos em ARB.** Chaves novas em `lib/core/l10n/arb/app_pt.arb` e `app_en.arb`, com descrição; nenhuma contém "mana" (NFR6.3). Planos: `plansPeriodMonthly` ("por mês"), `plansPeriodSemestral` ("a cada 6 meses"), `plansPeriodYearly` ("por ano"), `plansCardSemantics` ("{title}, {price} {period}"), `plansSubscribe` ("Assinar"), `plansYourPlan` ("Seu plano"), `plansManage` ("Gerenciar assinatura"), `plansManagedOnWeb` ("Assinatura feita no site"), `plansRestore` ("Restaurar compras"), `plansUnavailable` ("Planos indisponíveis agora"), `plansRetry` ("Tentar de novo"), `plansTierFailed` ("Não foi possível confirmar seu plano atual"), `plansStoreOpenFailed` ("Não foi possível abrir a loja"). Compra (W4 e faixas): `purchaseSuccessTitle`, `purchaseSuccessBody` (texto do W4 em `inception/refined-mockups/mockups.md`), `purchasePending` ("Compra aguardando aprovação"), `purchaseNotConfirmed` ("Não foi possível confirmar a compra: {reason}"), `purchaseReasonInvalidReceipt`, `purchaseReasonProductUnknown`, `purchaseReasonExpired` ("assinatura vencida ou reembolsada"), `purchaseOwnedByOther` ("Esta assinatura pertence a outra conta do RunMind"), `purchaseNotValidated` ("Não foi possível confirmar a compra agora"), `purchaseStoreError`. Restaurar: `restoreNone` ("Nenhuma assinatura ativa encontrada"), `restoreFailed` ("Não foi possível restaurar agora"). Código: `promoLabel`, `promoApply` ("Aplicar"), `promoRedeem` ("Resgatar na loja"), `promoValid` ("{discount} — resgate na loja para aplicar"), `promoDiscountPercent` ("{value}% {duration}"), `promoDiscountFixed` ("{amount} {duration}"), `promoDurationOnce`, `promoDurationRepeating`, `promoDurationForever`, `promoNotFound`, `promoInactive`, `promoExpired` ("Código expirado"), `promoExhausted`, `promoTierMismatch`, `promoAlreadyRedeemed` ("Você já usou este código"), `promoInvalidFormat`, `promoUnavailable` ("Não foi possível validar o código agora"). Consumo: `consumptionTitle` ("RunPoints"), `consumptionBalance` ("{current} de {max}"), `consumptionRenews` ("Renova em {date}"), `consumptionWeek`, `consumptionDaySemantics` ("{day}: {points} RunPoints"), `consumptionHistoryFailed`. As duas línguas com as mesmas chaves (o teste de EN da U1 confere). `make codegen`. (NFR6.3)
- [x] **Etapa 17 — Tela Planos (W3) e modal W4** (`subscription/presentation/`), com o layout do design "Runmind Android: fluxo de telas" (S6–S12) sem mudança (`project.md`):
  - `PlansScreen`: esqueleto de três cartões sem texto de preço em `loading`; `ErrorState` "Planos indisponíveis agora" com `plansRetry` em `unavailable`; em `ready`, os `PlanCard` na ordem do `PlanCatalog`, `PromoCodeField`, `RestorePurchasesButton`, `ManageSubscriptionButton` com tier pago e `StatusBanner` para `tierFailed` (com `plansRetry` relendo o tier), `storeOpenFailed` e resultados de faixa (pendente, não validada com `plansRetry` → `retry(localId)`, recusada, outra conta, restauração); `PurchaseResultModal` para `success` e para os resultados da restauração;
  - `PlanCard`: título, preço da loja e período; "Seu plano" em texto quando é o `activeProductId` (nunca só cor); botão desativado com operação em curso ou tier pago; `MergeSemantics` com `plansCardSemantics` e "Seu plano";
  - `PromoCodeField`: `TextField` com o texto do controller, `promo_apply`, motivo embaixo do campo (`promo_reason`), `DiscountBanner` com `promo_redeem`; desconto `percent` → "20%", `fixed` → valor em centavos formatado em BRL pelo `intl` [ver item 6], mais o texto de `duration`;
  - `ManageSubscriptionButton`: com `isWebSubscription`, só o texto "Assinatura feita no site", sem ação (NFR2.16);
  - nenhuma string, rota ou URL do Stripe; alvos de 48 dp; `Key`: `plans_card_<productId>`, `plans_restore`, `plans_manage`, `promo_field`, `promo_apply`, `promo_redeem`, `promo_reason`, `purchase_result_modal`, `plans_retry`.

  Rastreia AC9.1.1–AC9.1.6, NFR2.16, NFR4.11, NFR9.6, NFR10.4, NFR10.5.
- [x] **Etapa 18 — Tela Consumo (W5)** (`consumption/presentation/`; S13–S14): `RunPointsBar` com a barra (`max` 0 → vazia) e o texto `consumptionBalance`, mais `consumptionRenews` com `DateFormat.yMMMd(locale)` em `resetAt.toLocal()`; `RunPointsWeekChart` com sete barras feitas com widgets do DesignSystem (sem `fl_chart`, tech-stack-decisions) e o valor de cada dia em texto e no `Semantics`; erro só do gráfico com `consumption_retry`; `ErrorState` com `consumption_retry` quando o saldo falha. `Key`: `consumption_bar`, `consumption_chart`, `consumption_retry`. Rastreia AC9.1.7, FR9.7, NFR4.11, NFR10.4, NFR10.5.
- [x] **Etapa 19 — Testes de widget (27)**, commit `test(u12-19): widget tests for W3, W4 and W5 … (IDs)`:
  - `test/features/subscription/presentation/plans_screen_test.dart` (15): dublês que não respondem → esqueleto e nenhum texto de preço; três cartões com o preço da loja; produto ausente não aparece; "Seu plano" no ativo e "Gerenciar assinatura"; tier do Stripe → "Assinatura feita no site" e nada abre; indisponível com "Tentar de novo" refaz a busca; tier com falha mostra os cartões e a faixa; dois toques seguidos num plano → uma compra; modal W4 de sucesso; faixa "Compra aguardando aprovação"; faixa "Esta assinatura pertence a outra conta do RunMind"; restaurar sem nada → "Nenhuma assinatura ativa encontrada"; EN sem texto em português; fonte em 200% sem overflow, com preço e botões visíveis; `Semantics` do cartão lê título, preço com período e "Seu plano", e `meetsGuideline(androidTapTargetGuideline)`;
  - `test/features/subscription/presentation/promo_code_field_test.dart` (5): motivo embaixo do campo com o texto mantido; código válido mostra o desconto e "Resgatar na loja"; formato inválido mostra o motivo sem chamar o servidor; "Não foi possível validar o código agora" com o texto mantido; tocar em "Resgatar na loja" chama o `RedeemPromoCode`;
  - `test/features/consumption/presentation/consumption_screen_test.dart` (7): "62 de 100" e a data de renovação; sete barras com o valor em texto; histórico com falha mostra o erro só no gráfico e o saldo fica; saldo com falha mostra `ErrorState` com "Tentar de novo"; nenhuma ocorrência de "mana" (sem diferenciar maiúsculas) na árvore de widgets nem nos dois ARB; EN sem português; fonte em 200% sem overflow.

  Rastreia AC9.1.1–AC9.1.7, NFR6.3, NFR9.6, NFR10.4, NFR10.5.
- [x] **Etapa 20 — Testes de integração completos** com o `AppHarness`, o `FakeStoreGateway` e os servidores simulados (2, somados aos das Etapas 5 e 14), em `test/integration/u12_subscription_test.dart`: compra entregue pelo dublê logo na abertura do app, sem abrir Planos, vai ao `/verify` e é concluída (NFR4.6); `/verify` com 503 em todas as tentativas mostra "Não foi possível confirmar a compra agora" com "Tentar de novo", não conclui na loja e o tier continua `free` (AC9.1.4, NFR2.11).

### Verificação e registro

- [x] **Etapa 21 — Verificação local.** No `runmind-app-flutter`: `make codegen`; `flutter analyze` sem erro (`very_good_analysis` estrito e `riverpod_lint`); o comando da U12 de `unit-test-instructions.md` verde; o comando de verificação da intent (`cd ../runmind-app-flutter && flutter analyze && flutter test --coverage && ./scripts/check_coverage.sh 60`) verde; `make secrets` e `make version-gate` verdes. Sem build, sem `pod install`, sem tag, sem envio às lojas. (NFR5.6, NFR5.7, NFR2.13)
- [x] **Etapa 22 — Registro.** `code-summary.md` (o que foi construído, as versões e limites conferidos na Etapa 2, os ajustes nos testes da U1 e os itens da U12 para a rodada em aparelho da U14: compra, pendente, restauração e código promocional com testadores de sandbox e de licença no sabor `staging`; a Billing Library exigida pelo Play no dia do envio; se o Play volta a entregar um token recusado depois de 7 dias; "Gerenciar assinatura" nos dois sistemas; e a lembrança de que o próximo build iOS vai atualizar `ios/Podfile.lock`/SPM com o plugin novo), `traceability.json` e `source-manifest.json` com todos os caminhos criados, alterados e apagados no `runmind-app-flutter`.

## Rastreio história → etapas

| História / critério | Etapas |
|---|---|
| US9.1 — AC9.1.1 (folha nativa com os product IDs e `/verify`) | 2, 5, 6, 7, 9, 10, 13, 17, 19 |
| US9.1 — AC9.1.2 (tier pago só de `/user/me/tier`, sem direito local) | 5, 6, 10, 13, 17, 19 |
| US9.1 — AC9.1.3 ("Restaurar compras" na tela de planos, dentro de Configurações; sem restauração automática, ADR-008) | 11, 13, 17, 19 |
| US9.1 — AC9.1.4 (erro com "Tentar de novo" e tier igual) | 9, 10, 13, 17, 19, 20 |
| US9.1 — AC9.1.5 ("Gerenciar assinatura" na loja; sem Stripe) | 12, 13, 17, 19 |
| US9.1 — AC9.1.6 (código promocional, motivo e texto mantido; resgate na loja) | 6, 12, 13, 16, 17, 19 |
| US9.1 — AC9.1.7 (saldo de RunPoints, 7 dias, sem "mana") | 14, 15, 16, 18, 19 |
| NFR4.5–NFR4.11, NFR9.6, NFR9.7 (fila, conclusão, repetição, uma operação, estados com saída, esqueleto, tier relido) | 5, 9, 10, 11, 13, 15, 17, 19, 20 |
| NFR2.11–NFR2.16, NFR8.3 (validação só no servidor, sem credencial de loja, recusadas no armazenamento seguro, links fixos, sem Stripe, Sentry sem identificadores) | 2, 3, 4, 7, 8, 10, 12, 17, 20 |
| NFR1.3, NFR5.6, NFR5.7, NFR6.3, NFR10.4, NFR10.5 | 1, 2, 16, 17, 18, 19, 21 |

## Assumptions

- **`StorePurchase.localId`** (Etapa 5, refinado na Etapa 7): identificador local, só em memória, que o `InAppPurchaseStoreGateway` dá a cada compra entregue pela loja, para achar de volta o `PurchaseDetails` do plugin no `complete` e para o `retry` do "Tentar de novo". Nada upstream o pede; a obra precisa dele porque uma compra pendente (Ask to Buy, pagamento pendente no Play) pode chegar sem `transactionId`, e o domínio não pode carregar o objeto do plugin. Não vai ao servidor, ao disco nem ao Sentry.

## Pontos para o usuário decidir

1. **Versões e piso do Flutter.** O plano fixa `in_app_purchase` 3.3.2, `in_app_purchase_storekit` 0.4.17+1 e `in_app_purchase_android` 0.5.4 (Billing 8.0.0). Esse conjunto pede Flutter ≥ 3.44 / Dart ≥ 3.12; o Flutter local é 3.50, mas o `pubspec.yaml` declara `flutter: ">=3.35.0"` e `sdk: ^3.10.4`, e o desenho (performance-design) pediu que a restrição dos pacotes fosse "atendida pelo Flutter do projeto (>=3.35.0)". O plano sobe o `environment` para `>=3.44.0` / `^3.12.0`. Por quê: o `in_app_purchase_storekit` 0.4.17 corrige "compras que nunca concluem no iOS 27" e o 0.4.14 traz `showManageSubscriptions`. A alternativa que mantém o piso em 3.38 (`in_app_purchase` 3.2.4, `_storekit` 0.4.13, `_android` 0.5.0) fica sem essas duas correções. Existe ainda o `_android` 0.5.5, com a Billing 9; o plano fica na 8, como pedido.
2. **Troca de plano com tier pago.** Com tier pago, o plano desativa a compra nos outros cartões, e a troca de plano é feita em "Gerenciar assinatura", na loja. Por quê: no Android, comprar outro produto sem `changeSubscriptionParam` cria uma segunda assinatura paga. O functional-spec só diz que o botão principal vira "Gerenciar assinatura".
3. **Duas tags novas no filtro do Sentry.** O plano acrescenta `failure.product` e `failure.platform` à lista de tags permitidas do `ErrorReporter` (Etapa 4), para o `PurchaseFailure` levar o `productId` e a plataforma, como pede o security-design. Os valores são fixos (três IDs e `ios`/`android`), mas é uma mudança num controle de segurança da U1.
4. **Fim da restauração.** O plugin não avisa quando acabou de entregar as compras restauradas. O plano espera o `restorePurchases()` terminar e mais 2 s sem nova compra antes de dar "Nenhuma assinatura ativa encontrada". Esse número não vem de nenhum documento.
5. **Compra Android sem `orderId`.** O `/verify` exige `transactionId`, e no Android ele é o `orderId`. Se a loja entregar uma compra sem `orderId`, o plano não a envia: ela fica aberta (o Play reembolsa em 3 dias se ninguém reconhecer) e o caso é relatado ao Sentry. Mudar isso exigiria mexer no backend, o que está fora da U12.
6. **Texto do desconto.** O `ValidateResponse` não traz `durationInMonths`. O plano mostra `repeating` como "nos primeiros meses", `once` como "no primeiro pagamento" e `forever` como "em todos os pagamentos", e lê um desconto `fixed` como centavos de real, igual ao cupom do Stripe.
7. **Ordem dos commits com a U10.** O código da U10 está na árvore, mas ainda não foi commitado, e a U12 altera arquivos que a U10 também alterou: `route_screens.dart`, os ARB, `error_reporter.dart`, `app_harness.dart` e `app_shell_test.dart`. Um commit da U12 nesses arquivos levaria junto as mudanças da U10. O plano supõe que a U10 seja commitada antes do primeiro commit da U12. Se não for, as etapas da U12 ficam sem commit até lá.
8. **iOS, fora deste plano.** Nenhum arquivo de `ios/` é tocado. Quatro pontos dependem de você:
   - a capacidade In-App Purchase é ligada no App ID dos dois bundles, no portal da Apple;
   - o próximo build iOS vai regenerar `ios/Podfile.lock` (ou o pacote SPM) com o plugin novo, em cima das suas mudanças não commitadas;
   - o arquivo `.storekit` para testar no Xcode, citado no tech-stack-decisions, mexeria no `project.pbxproj` e fica para a rodada em aparelho (U14);
   - o plano usa o `BuildConfig.playPackage` (do `env/<sabor>.json`) em vez do `PackageInfo` no link "Gerenciar" do Android. O valor por sabor é o mesmo, e o `StoreLauncher` da U1 já o usa.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "custom",
  "source": "team",
  "ordering": "no app Flutter, a lógica (domínio, estado e serviços) tem o teste escrito antes da implementação, primeiro falhando e depois passando, e as telas recebem testes de widget/integração depois de prontas; no app web não há suíte automatizada e cada fase é verificada manualmente, com os itens registrados como UAT ao final da fase.",
  "scope": "mvp",
  "test_strategy": "standard",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: custom\n- **Ordering**: no app Flutter, a lógica (domínio, estado e serviços) tem o teste escrito antes da implementação, primeiro falhando e depois passando, e as telas recebem testes de widget/integração depois de prontas; no app web não há suíte automatizada e cada fase é verificada manualmente, com os itens registrados como UAT ao final da fase.\n- **Methodology evidence**: `custom` porque as duas bases seguem cadências\n  diferentes. Web: zero arquivos `*.test.*`/`*.spec.*`, nenhum framework de\n  teste, nenhum script `test` no `package.json` (confirmado em\n  `aidlc/spaces/default/codekb/runmid-app/technology-stack.md` e\n  `aidlc/spaces/default/codekb/runmid-app/code-quality-assessment.md`).\n  Flutter: 62 arquivos `*_test.dart` (unit, widget, golden, integração) e\n  cerca de 373 testes verdes; pares de commit\n  `test(...): add failing tests ... (RED)` → `feat(...): ... (GREEN)` na\n  maioria dos planos de domínio/estado (ex.: `b98903f` → `05c7d44`);\n  `mocktail` + `http_mock_adapter`.\n- **Web:** nenhuma suíte automatizada nova; a revisão manual e o UAT por\n  fase seguem como gate principal.\n- **Flutter — cobertura:** mínimo de 60% das linhas. Este é o piso do time\n  para o app e substitui o padrão de 80% do escopo `mvp`.\n- **Flutter — onde a cobertura é checada:** um script local roda os testes\n  e checa os 60% antes de criar a tag de versão e buildar. Não há CI para o\n  app; a tag só é criada com o script verde.\n- **Flutter — verificação em aparelho:** uma rodada única em aparelho de\n  verdade antes do envio às lojas. Isso é diferente, de propósito, do UAT\n  por fase da web: no app, as fases avançam com a suíte automatizada verde,\n  e a verificação humana em aparelho acontece uma vez, antes da publicação."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "custom",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Custom ordering - no app Flutter, a lógica (domínio, estado e serviços) tem o teste escrito antes da implementação, primeiro falhando e depois passando, e as telas recebem testes de widget/integração depois de prontas; no app web não há suíte automatizada e cada fase é verificada manualmente, com os itens registrados como UAT ao final da fase.",
      "Implementation and tests - preserve that exact ordering; do not convert it to layer-local TDD.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:e8203f9dda86681a82af22b1f97e836b8c42f9e9ba62691d9294c8e6844df441",
  "contract_sha256": "sha256:4630f7c7de302603a75b7e2a6fad7b109c312d533b897ab229e020b526a2bfe9"
}
```

O piso de 80% e o CI do escopo `mvp` são substituídos, para o app Flutter, pela regra do time (`team.md`): 60% de linhas, checados pelo script local; não há CI para o app.
