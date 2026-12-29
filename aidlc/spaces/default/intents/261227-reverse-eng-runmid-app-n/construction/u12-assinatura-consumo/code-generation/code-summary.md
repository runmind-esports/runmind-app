# Resumo da geração de código — U12 u12-assinatura-consumo

Repositório: `runmind-app-flutter` (sem commit, sem push, sem build, sem `pod install`, sem envio às lojas). As mudanças da U10, ainda sem commit, foram preservadas: a U12 foi construída por cima delas e não tocou em `lib/features/events/`. Nada em `ios/` nem em `android/` foi alterado (as mudanças iOS que já estavam na árvore continuam como estavam). Nenhuma mudança no backend.

## O que foi construído

- **Assinatura** (`lib/features/subscription/`), em camadas:
  - `domain/`: `PlanCatalog`, `PlanProduct`, `UserTier`, `StorePurchase` (escrito à mão, com `toString` sem identificadores), `VerifyOutcome`, `PurchaseResult`, `RestoreResult`, `PromoDiscount`/`PromoCodeError`, `PurchaseFailure`, as interfaces `StoreGateway`, `SubscriptionRepository`, `RejectedPurchases` e `StoreLinkOpener`, o serviço `PurchaseQueue` e os usecases `LoadPlans`, `VerifyPurchase` (1 chamada + 3 repetições de 1, 2 e 4 s), `RestorePurchases`, `ValidatePromoCode`, `RedeemPromoCode` e `ManageSubscription`;
  - `data/`: DTOs (json_serializable), `SubscriptionApi`, `ApiSubscriptionRepository`, `InAppPurchaseStoreGateway` (único arquivo que importa `in_app_purchase*`), `SecureRejectedPurchases` (SHA-256 no armazenamento seguro, 7 dias) e `StoreLinkLauncher`;
  - `presentation/`: `TierController`, `PlansController`/`PlansState`, `PromoCodeController`/`PromoCodeState`, a `PlansScreen` (W3), o modal W4 e os widgets `PlanCard`, `PromoCodeField`, `DiscountBanner`, `RestorePurchasesButton` e `ManageSubscriptionButton`;
  - `subscription_providers.dart`: composição; a fila e o que ela usa são keepAlive.
- **Consumo** (`lib/features/consumption/`): `RunPointsBalance`, `DailyRunPoints`, `ConsumptionRepository`, `ReadBalance`, `ReadWeekHistory`, `BalanceDto`/`HistoryDto`, `ConsumptionApi` (pelo `chatAgentApiProvider`), `ApiConsumptionRepository`, `ConsumptionController`/`ConsumptionState` (saldo e histórico separados) e a `ConsumptionScreen` (W5) com `RunPointsBar` e `RunPointsWeekChart` feito com widgets do app.
- **Fatia mínima de ponta a ponta** em cada capacidade, antes do detalhe: compra (Etapa 5) e Consumo "62 de 100" (Etapa 14).
- **Arquivos compartilhados alterados:**
  - `pubspec.yaml` e `pubspec.lock`: `in_app_purchase: 3.3.2`, `in_app_purchase_storekit: 0.4.17+1`, `in_app_purchase_android: 0.5.4` e `crypto: 3.0.7`, todos sem `^`; `flutter: ">=3.44.0"` (ver Desvios);
  - `scripts/check_secrets.sh`: chave pública do RevenueCat (`(appl|goog)_[A-Za-z0-9]{20,}`) e o SDK do RevenueCat procurado só em `pubspec.yaml`/`pubspec.lock`;
  - `lib/core/observability/error_reporter.dart`: `_allowedTags` ganhou só `failure.product` e `failure.platform`;
  - `lib/core/providers.dart`: `secureKeyValueProvider`; `lib/app/startup.dart`: override com o `secureStorage` e `purchaseQueueProvider.start()` antes de devolver o `StartedApp`;
  - `lib/app/settings_shell.dart`: `content` por rota (aba sem conteúdo continua "Em breve"); `lib/app/route_screens.dart`: `settingsContent` com Planos e Consumo;
  - `lib/core/l10n/arb/app_pt.arb` e `app_en.arb`: as chaves da Etapa 16, nas duas línguas, sem a palavra "mana".

## Conferências da Etapa 2 (no cache do pub, 28/dez/2026)

| Conferência | Resultado |
|---|---|
| `deployment_target` do `in_app_purchase_storekit` 0.4.17+1 | iOS 13.0 (podspec e `Package.swift`), ≤ 15.0 |
| `minSdk` do `in_app_purchase_android` 0.5.4 | 21, ≤ 28 |
| Billing Library do `in_app_purchase_android` 0.5.4 | `com.android.billingclient:billing:8.0.0` |
| Restrição dos três pacotes | `sdk: ^3.12.0`, `flutter: ">=3.44.0"`; atendida pelo Flutter 3.50.0 / Dart 3.14.0 local |
| SDK do RevenueCat no `pubspec.lock` | ausente |

## Ajustes nos testes da U1

- `test/helpers/fake_store_gateway.dart` (novo): `FakeStoreGateway`.
- `test/helpers/app_harness.dart`: `storeGateway` sempre sobrescrito (nenhum teste chama o plugin) e `purchaseWaitProvider` sem espera real; fecha o dublê no `dispose`.
- `test/app/app_shell_test.dart`: o teste das quatro abas registra o tier no `runmid` e `/mana/status` e `/mana/history` no `chat`; a aba Conta continua "Em breve".

## Testes (139 novos; a suíte inteira tinha 149 antes da U12)

| Tipo | Arquivos | Testes |
|---|---|---|
| Unidade da lógica (antes, RED → GREEN) | error reporter (4), gateway (8), API (7), repositório (5), `UserTier` (5), recusadas (6), `VerifyPurchase` (7), fila: conclusão (8) e ciclo de vida (8), restauração (8), código (6), links da loja (6), `TierController` (5), `PlansController` (9), `PromoCodeController` (6), consumo API (5), `ConsumptionController` (5) | 108 |
| Widget (depois das telas) | `plans_screen_test` (15), `promo_code_field_test` (5), `consumption_screen_test` (7) | 27 |
| Integração (`AppHarness` + `FakeStoreGateway` + servidores simulados) | `u12_subscription_test` (3), `u12_consumption_test` (1) | 4 |

### Saídas RED registradas (sem commit, como pedido)

| Etapa | Saída do `flutter test` antes da implementação |
|---|---|
| 4 | compilação: `Couldn't find constructor 'PurchaseFailure'`; depois do tipo criado, 3 de 4 falham: `Actual: {'failure.code': 'purchase.failed'}` (tags `failure.product`/`failure.platform` cortadas pelo filtro) |
| 5 | compilação: `Error when reading 'lib/features/subscription/data/in_app_purchase_gateway.dart'`, `Undefined name 'PlanCatalog'`, `Method not found: 'PlanProduct'` |
| 6 | `Member not found: 'promoPath'`, `'PromoValidateResponseDto' isn't a type`, `The method 'validatePromo' isn't defined` |
| 7 | 4 de 8 falham: loja indisponível, plano básico do Android (`Expected: ['pro_monthly', 'pro_yearly']`), conclusão com `pendingCompletePurchase` falso, `unfinished` (`Actual: []`) |
| 8 | `No named parameter with the name 'now'`, `Member not found: 'SecureRejectedPurchases.keyFor'` |
| 9 | 4 falham: 422 → `notValidated` em vez de `rejected`, 503 com 1 chamada em vez de 4, tempo esgotado sem repetir, 400 → `notValidated` em vez de `badRequest` |
| 10 | 7 de 8 falham na conclusão; o ciclo de vida não compila (`The method 'retry' isn't defined`, `'takeUnseen' isn't defined`) |
| 11 | `Error when reading 'lib/features/subscription/domain/restore_result.dart'`, `'RestorePurchases' isn't a type` |
| 12 | `Error when reading '.../usecases/validate_promo_code.dart'`, `'.../data/store_link_launcher.dart'` |
| 13 | `Error when reading '.../promo_code_controller.dart'`, `Undefined name 'validatePromoCodeProvider'`, `The method 'applyCode' isn't defined for the type 'PlansController'` |
| 14 | `Error when reading 'lib/features/consumption/domain/run_points_balance.dart'`, `Type 'ConsumptionApi' not found` |
| 15 | `Error when reading '.../daily_run_points.dart'`, `The method 'weekHistory' isn't defined` |

### Comandos e resultados (28/dez/2026)

| Comando | Resultado |
|---|---|
| `flutter test test/core/runner_ready_test.dart` (Etapa 1) | 1 teste verde |
| `flutter test` antes de qualquer mudança (linha de base) | 149 verdes |
| `make codegen` | verde |
| `flutter analyze` | `No issues found!` |
| Comando da U12 (`flutter test test/core/observability test/features/subscription test/features/consumption test/integration/u12_subscription_test.dart test/integration/u12_consumption_test.dart test/app/app_shell_test.dart`) | 155 verdes |
| Comando da intent (`flutter analyze && flutter test --coverage && ./scripts/check_coverage.sh 60`) | 288 verdes; `Line coverage: 88.43% (2462 of 2784 lines; floor 60%)` |
| Cobertura só dos arquivos da U12 (sem gerados), lida do `coverage/lcov.info` | 90,49% (999 de 1104 linhas), informativo |
| `make secrets` | `OK: no secrets found in tracked files` |
| `make version-gate` | `OK: build number 1000 > 6` |

Nenhum limite de cobertura foi alterado. Nenhuma exclusão de cobertura nova.

## Decisões de implementação

- **`TierController` é um `Notifier` síncrono com estado `AsyncValue<UserTier>`.** No Riverpod 3, um `AsyncNotifier` que volta a `loading` herda o valor anterior (`copyWithPrevious`); com o `Notifier` o plano sai da memória de verdade no `SessionEnded` (NFR2.12).
- **"Comprando" dura até a loja devolver algo daquele produto** (comprada, pendente, cancelada ou erro), ou até a folha não abrir. Terminar a operação quando a folha abre deixava passar um segundo toque.
- **O fluxo de compras do gateway é uma assinatura única compartilhada**, para cada compra receber um só `localId`, mesmo com a fila e a tela escutando.
- **Resultados da restauração** voltam ao `restore()` e não vão ao fluxo de resultados da tela; a tela mostra o `RestoreResult` no modal W4 (falha com "Tentar de novo").
- **Retorno de `/verify` no domínio:** um alias de registro, `VerifyReceipt = ({transactionId, tier, status})`, com os mesmos três campos que o plano descreve para o `verify` do repositório. Não é um dado novo.
- **Retorno de `ValidatePromoCode`:** um registro `({PromoDiscount? discount, PromoCodeError? error})`, com os dois tipos do plano.
- **Pontos para o usuário decidir** aplicados com a resposta padrão: com tier pago a compra fica desativada e a troca é por "Gerenciar assinatura"; tags `failure.product`/`failure.platform`; 2 s de calma na restauração (`PurchaseQueue.restoreCalm`); compra Android sem `orderId` não vai ao `/verify` e é relatada como `INVALID_INPUT`; desconto `repeating` = "nos primeiros meses", `once` = "no primeiro pagamento", `forever` = "em todos os pagamentos", `fixed` em centavos formatado em BRL.
- O teste "sem a palavra mana" usa limite de palavra (`\bmana\b`), porque "Manage subscription" (EN) contém a sequência "mana" sem ser a palavra.

## Desvios do plano

1. **`sdk` do `pubspec.yaml` ficou em `^3.10.4`, não em `^3.12.0`.** O piso aprovado `flutter: ">=3.44.0"` entrou, e o Flutter 3.44 já traz Dart ≥ 3.12, então o piso efetivo é o mesmo. Com `sdk: ^3.12.0`, a versão de linguagem do pacote passa a 3.12, que liga os parâmetros nomeados privados (`releaseVersion: 3.12.0` no analyzer 14.3.0). Aí o `prefer_initializing_formals` do `very_good_analysis` acusa 11 infos em código da U1 e da U10 que a U12 não deve mexer (`session.dart`, `route_guard.dart`, `provider_returns.dart`, `api_client.dart`, `startup.dart` e `lib/features/events/data/registration_launcher.dart`), e o `flutter analyze` sai com 1. A alternativa seria desligar a regra ou reescrever esses arquivos. Se quiser `^3.12.0`, é preciso decidir entre: migrar esses construtores para parâmetros privados; ou desligar `prefer_initializing_formals`.
2. **Ordem dentro das Etapas 5 e 16:** os textos dos dois ARB foram acrescentados inteiros na Etapa 5, porque a tela mínima já precisava de parte deles; a Etapa 16 conferiu as chaves, o `gen-l10n` e a ausência de "mana".
3. **O `PlansController` já escuta o tier na Etapa 5**, porque o teste de integração da fatia pede o cartão marcado "Seu plano" depois da compra.
4. **Contagem de testes:** 139 em vez de "cerca de 142" (108 de unidade, não 111: o teste de "loading → ready" da Etapa 5 é o mesmo da Etapa 13, e o da fila da Etapa 5 é o primeiro dos 8 de conclusão).
5. **Commits RED/GREEN não foram feitos**, como pedido no brief; as saídas RED estão acima.

## Não executado, e por quê

- Commits, push, tag, build, `pod install`, build iOS e envio às lojas: proibidos no brief.
- Compra real, restauração, código promocional e "Gerenciar assinatura" nas lojas: ficam para a rodada em aparelho da U14 (sem loja nem aparelho aqui).

## Para a rodada em aparelho da U14

- Compra, compra pendente, restauração e código promocional com testadores de sandbox (App Store) e de licença (Play), no sabor `staging`.
- A Billing Library exigida pelo Google Play no dia do envio (hoje o pacote traz a 8.0.0).
- Se o Play volta a entregar um token recusado depois de 7 dias (a lista guarda o hash por 7 dias).
- "Gerenciar assinatura" nos dois sistemas.
- O próximo build iOS vai atualizar `ios/Podfile.lock` (ou o pacote SPM) com o plugin novo, em cima das mudanças iOS não commitadas que já estão na árvore.
- A capacidade In-App Purchase precisa estar ligada no App ID dos dois bundles, no portal da Apple.

## Ordem dos commits com a U10

A U12 alterou arquivos que a U10 também alterou e que seguem sem commit: `route_screens.dart`, os dois ARB, `error_reporter.dart`, `app_harness.dart` e `app_shell_test.dart`. Um commit da U12 nesses arquivos levaria junto as mudanças da U10; a U10 precisa ser commitada antes.
