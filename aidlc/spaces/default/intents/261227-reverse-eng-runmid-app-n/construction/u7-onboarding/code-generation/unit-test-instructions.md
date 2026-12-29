# Instruções de teste — U7 u7-onboarding

## Framework e configuração

- Ferramentas:
  - `flutter_test` para unidade e widget;
  - `mocktail` para dublês das interfaces de `domain/` (`OnboardingRepository`, `OnboardingDraft`, `IntegrationStatus`, `ProviderConnector`) e da `Session`;
  - `http_mock_adapter` para o servidor dio simulado, pelo `test/helpers/mock_server.dart` da U1;
  - `fake_async` para os 5 s do gate no arranque, os 30 s do envio, o atraso de 500 ms do `SecureStore` e a animação da revelação.
- Nenhum pacote novo, de produção ou de teste.
- Testes de integração: `test/integration/u7_onboarding_test.dart`, com o `AppHarness` da U1 (`test/helpers/app_harness.dart`, que ganha `start({bool hasProfile = true})`), o `FakeSecureStore`, as `FakePreferences`, o `FakeBrowserLauncher` da U2 e um transporte de Sentry simulado. O pacote `integration_test` (aparelho) não é usado nesta unidade.
- Testes da U7:
  - `test/features/onboarding/`;
  - `test/core/storage/` (o novo `secure_store_onboarding_draft_test.dart` e os atuais);
  - `test/core/routing/` (a guarda segue igual com o gate real);
  - `test/app/` (o novo `onboarding_route_test.dart` e os atuais);
  - `test/integration/u7_onboarding_test.dart`.
- Antes de rodar, no `runmind-app-flutter`: `flutter pub get` e `make codegen` (gen-l10n, freezed, json_serializable e riverpod_generator, pelo Dart do Flutter):

```bash
cd ../runmind-app-flutter && flutter pub get && make codegen
```

## Como rodar só os testes da U7

Rode a partir da raiz do workspace (`runmid-app`), exatamente como está escrito.

**Prontidão do runner.** Etapa 1 do plano, antes do primeiro teste escrito antes:

```bash
cd ../runmind-app-flutter && flutter test test/core/runner_ready_test.dart
```

**Testes da U7.**

```bash
cd ../runmind-app-flutter && flutter test test/features/onboarding test/core/storage test/core/routing test/app test/integration/u7_onboarding_test.dart
```

**Regressão das integrações das outras unidades** (o gate real passa a rodar no arranque; o `AppHarness` responde 200 por padrão):

```bash
cd ../runmind-app-flutter && flutter test test/integration
```

**Durante cada passo RED/GREEN.** O mesmo comando pode ser rodado só com o arquivo da etapa, por exemplo:

```bash
cd ../runmind-app-flutter && flutter test test/features/onboarding/domain/profile_request_mapper_test.dart
```

**Privacidade isolada** (lesão e corpo do pedido fora de log, Sentry e `Preferences`):

```bash
cd ../runmind-app-flutter && flutter test test/features/onboarding/domain/onboarding_models_test.dart test/features/onboarding/data/onboarding_draft_test.dart test/features/onboarding/presentation/onboarding_controller_test.dart test/core/storage/secure_store_onboarding_draft_test.dart
```

**Cobertura dos testes da U7.** Comando à parte, sem aplicar o piso:

```bash
cd ../runmind-app-flutter && flutter test --coverage test/features/onboarding test/core/storage test/core/routing test/app test/integration/u7_onboarding_test.dart
```

## Metas de cobertura

- Piso do time: 60% das linhas (`team.md`, NFR5.5). É medido pelo Build and Test na suíte inteira do app montado, com `scripts/check_coverage.sh 60`; uma rodada só com os testes da U7 não julga esse piso. Se um comando desta unidade sair diferente de zero só por esse limite com todos os testes passando, isso é registrado com os resultados, não como teste falhando.
- Meta própria da unidade: `ProfileRequestMapper`, `QuestionValidator`, `OnboardingDraft`, `TrainingProfileGate` e `OnboardingController` com caminhos de sucesso e de falha exercitados (security-design "Testes de segurança"; performance-design "Testes de desempenho e resiliência").
- Nenhum limite é baixado para um passo passar.

## Dublês e simulações

- **Marcador da lesão:** os testes de privacidade usam `"joelho-teste-123"` em `injuryDetails` e conferem que ele não aparece em `Preferences`, eventos ou breadcrumbs do Sentry, `debugPrint` capturado, `toString()` de `OnboardingAnswers`, `SaveProfileRequest`, estado ou erro. No `SecureStore` ele aparece só na chave `runmind_onboarding_draft`.
- **Dublês gravadores:** `FakeSecureStore` (com atraso configurável), `FakePreferences` e um `ErrorReporter` com transporte em memória gravam tudo que recebem; o teste procura o marcador no que foi gravado.
- **Relógio:** `savedAt` e o prazo de 30 dias usam um relógio injetado com data fixa.
- **Servidor simulado:** `GET /api/v1/training/profile` com 200, 404 `{code: PROFILE_NOT_FOUND}`, 404 sem corpo, 500 e atraso além de 5 s; `POST /api/v1/training/profile` com 200, 500, 422, sem conexão e timeout de 30 s. O corpo recebido pelo `POST` é guardado para comparar com o golden.
- **Sessão:** `Session.changes` controlado pelo teste para emitir `Authenticated` com `sub` igual ou diferente e `SessionEnded`.
- **Conexões:** `IntegrationStatus` dublê com `true`, `false` e `null` por provedor; `ProviderConnector` dublê que conclui, cancela ou lança, e grava a ordem das chamadas.

## Dados de teste

- Fixtures JSON em `test/features/onboarding/fixtures/web_golden/` (respostas e o JSON que `mapAnswersToRequest` da web produz para elas, um arquivo por caso da Etapa 5) e `test/features/onboarding/fixtures/drafts/` (rascunho válido, de outro `sub`, vencido e ilegível). Nenhum dado real de corredor; nenhum segredo.
