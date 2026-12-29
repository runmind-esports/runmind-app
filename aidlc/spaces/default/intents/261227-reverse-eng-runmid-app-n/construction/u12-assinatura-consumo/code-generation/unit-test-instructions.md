# Instruções de teste — U12 u12-assinatura-consumo

## Framework e configuração

- Ferramentas:
  - `flutter_test` para unidade e widget;
  - `mocktail` para dublês, inclusive do `InAppPurchase` que o `InAppPurchaseStoreGateway` recebe por construtor;
  - `http_mock_adapter` para o servidor dio simulado, pelo `test/helpers/mock_server.dart` da U1;
  - `fake_async` para as esperas de 1, 2 e 4 s do `/verify`, para a janela de calma da restauração e para a validade de 7 dias da lista de recusadas.
- Pacotes novos no `pubspec.yaml`: só os de produção da Etapa 2 (`in_app_purchase`, `in_app_purchase_storekit`, `in_app_purchase_android` e `crypto`, com versão exata). Nenhum pacote de teste novo.
- Testes de integração: ficam em `test/integration/` e usam o `AppHarness` da U1, com o `FakeStoreGateway` e os servidores simulados. O pacote `integration_test` (aparelho) não é usado nesta unidade; a compra de verdade fica para a rodada em aparelho da U14.
- Testes da U12:
  - `test/core/observability/error_reporter_purchase_failure_test.dart`, mais o `error_reporter_test.dart` da U1 e o `error_reporter_failure_test.dart` da U10, que precisam continuar verdes;
  - `test/features/subscription/data/`, `test/features/subscription/domain/`, `test/features/subscription/presentation/`;
  - `test/features/consumption/data/`, `test/features/consumption/presentation/`;
  - `test/integration/u12_subscription_test.dart` e `test/integration/u12_consumption_test.dart`;
  - `test/app/app_shell_test.dart`, ajustado na Etapa 5 porque as abas Planos e Consumo deixam de ser "Em breve".
- Antes de rodar, no `runmind-app-flutter`: `flutter pub get` (depois da Etapa 2) e `make codegen` (gen-l10n, freezed, json_serializable e riverpod_generator, pelo Dart do Flutter; o `dart` do PATH é de outro SDK):

```bash
cd ../runmind-app-flutter && flutter pub get && make codegen
```

## Como rodar só os testes da U12

Rode a partir da raiz do workspace (`runmid-app`), exatamente como está escrito.

**Prontidão do runner.** Etapa 1 do plano, antes do primeiro teste escrito antes:

```bash
cd ../runmind-app-flutter && flutter test test/core/runner_ready_test.dart
```

**Testes da U12.** A pasta `test/core/observability` entra inteira para que os testes da U1 e da U10 sobre o `error_reporter.dart` alterado rodem junto:

```bash
cd ../runmind-app-flutter && flutter test test/core/observability test/features/subscription test/features/consumption test/integration/u12_subscription_test.dart test/integration/u12_consumption_test.dart test/app/app_shell_test.dart
```

**Durante cada passo RED/GREEN.** O mesmo comando pode ser rodado só com o arquivo da etapa, por exemplo:

```bash
cd ../runmind-app-flutter && flutter test test/features/subscription/domain/purchase_queue_completion_test.dart
```

**Cobertura dos testes da U12.** Fica num comando separado e não aplica o piso:

```bash
cd ../runmind-app-flutter && flutter test --coverage test/core/observability test/features/subscription test/features/consumption test/integration/u12_subscription_test.dart test/integration/u12_consumption_test.dart test/app/app_shell_test.dart
```

**Checagem de segredos da Etapa 3.** Também é um comando à parte; ele não roda teste:

```bash
cd ../runmind-app-flutter && make secrets
```

## Metas de cobertura

- **Piso do time:** 60% de linhas no app Flutter (`team.md`; substitui os 80% do escopo `mvp`), checado por `./scripts/check_coverage.sh 60`.
  - O piso vale para a suíte inteira do projeto montado. Quem mede é o Build and Test, com o comando de verificação da intent: `cd ../runmind-app-flutter && flutter analyze && flutter test --coverage && ./scripts/check_coverage.sh 60`.
  - Uma rodada só dos testes da U12 não julga o piso.
- **Meta própria:** a U12 não tem. Nenhum limite de cobertura é alterado.

## Dublês

- **Loja:**
  - `FakeStoreGateway` (`test/helpers/fake_store_gateway.dart`, novo): produtos configuráveis, um `StreamController` para entregar compras, a lista de `unfinished()` e contadores de `buy`, `restore`, `complete`, `presentCodeRedemption` e `showManageSubscriptions`;
  - o `AppHarness` sempre o usa, então nenhum teste chama o plugin de verdade.
- **Plugin:** `InAppPurchase` dublê (`mocktail`) só no `in_app_purchase_gateway_test.dart`, com `PurchaseDetails` e `GooglePlayProductDetails` de teste montados no próprio teste.
- **Domínio e controllers:** `SubscriptionRepository`, `RejectedPurchases`, `StoreLinkOpener`, `ConsumptionRepository` e os usecases, todos dublês (`mocktail`) nos testes de domínio e dos controllers.
- **Servidores simulados:**
  - `ApiSubscriptionRepository` e `SubscriptionApi` usam o `MockService` do `runmid-api` simulado (`https://runmid.test`), com contagem de chamadas a `/api/v1/subscriptions/verify`, `/api/v1/subscriptions/user/me/tier` e `/api/v1/promo-codes/validate`;
  - `ConsumptionApi` usa o `MockService` do `chat-agent` simulado (`https://chat.test`).
- **Armazenamento seguro:** `FakeSecureStore` da U1 (implementa `SecureKeyValue`) no `secure_rejected_purchases_test.dart`, inclusive no modo que lança na leitura.
- **Tempo:** relógio e função de espera injetados na `PurchaseQueue`, no `VerifyPurchase` e no `SecureRejectedPurchases`. Nenhum teste espera de verdade.
- **`ErrorReporter`:** os testes leem os eventos depois do `beforeSend`, como no `error_reporter_test.dart` da U1, para conferir que nenhum identificador de compra aparece.
- **Plataforma:** `debugDefaultTargetPlatformOverride` (iOS ou Android) nos testes que dependem dela, sempre desfeito no `tearDown`.

## Dados de teste

- **Produtos:** `pro_monthly`, `pro_semestral` e `pro_yearly`, com preços de teste ("R$ 29,90", "R$ 149,90", "R$ 249,90") e, no Android, um `pro_monthly` com plano básico e uma oferta, para provar que só o plano básico fica.
- **Compras:**
  - iOS com `transactionId` `2000000123456789`;
  - Android com `orderId` `GPA.1234-5678-9012-34567` e `purchaseToken` `tok-SEGREDO-TESTE`;
  - uma compra `pending`, uma `canceled` com `needsCompletion` e uma Android sem `orderId`.
  - São marcadores fáceis de procurar nos relatos e no armazenamento seguro.
- **Respostas do `/verify`:**
  - 200 com `active`, `pending`, `expired` e `revoked`;
  - 422 com `INVALID_RECEIPT`, `PRODUCT_UNKNOWN` e `PURCHASE_OWNED_BY_OTHER_ACCOUNT`;
  - 400 `INVALID_INPUT`, 503 `STORE_UNAVAILABLE` e 500 `INTERNAL`.
  - Todas no formato de `runmid-api/internal/storepurchase/adapters/dto.go`.
- **Tier:** no formato do `TierStatus`:
  - `{tier: "free", status: "NO_SUBSCRIPTION"}`;
  - `{tier: "pro", status: "ACTIVE", interval: "monthly"}`;
  - o mesmo com `customerId: "cus_test"` (assinatura do site);
  - um campo a mais, para provar que é ignorado.
- **Código promocional:**
  - `PROMO_1` válido (`percent`, 20, `once`) e `PROMO-TESTE` para os relatos;
  - os seis `PROMO_CODE_*` com 400/404;
  - entradas com espaço, `&`, `/` e 65 caracteres.
- **Consumo:**
  - `{currentMana: 62, maxMana: 100, periodType, periodStart, nextResetAt, tier}`;
  - um saldo com `maxMana: 0`;
  - `{days: [{date: "2026-12-21", manaCost: 4}, …]}` com 7 dias.
- **Sessão:** JWTs de teste dos helpers da U1, nunca tokens reais. Nenhum teste chama serviço real, loja real ou rede.
