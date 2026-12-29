# Instruções de teste — U13 u13-conta-whatsapp

## Framework e configuração

- Ferramentas:
  - `flutter_test` para unidade e widget;
  - `mocktail` para dublês das interfaces de `domain/` (`AccountRepository`, `WhatsAppRepository`, `InAppBrowser`, `ExternalLinkLauncher`), do `Reauthenticator` (contrato 7), da `Session` e do `AccountDataWiper`;
  - `http_mock_adapter` para o servidor dio simulado, pelo `test/helpers/mock_server.dart` da U1;
  - `fake_async` para os 30 s de tempo limite e para o código da Apple de 6 min.
- Nenhum pacote novo, de produção ou de teste (NFR1.4).
- Testes de integração: `test/integration/u13_account_whatsapp_test.dart`, com o `AppHarness` da U1 (`test/helpers/app_harness.dart`), o `FakeSecureStore`, `Preferences` sobre backend em memória (`test/helpers/fake_preferences.dart`), um dublê do `sign_in_with_apple` da U2 e um transporte de Sentry simulado. O pacote `integration_test` (aparelho) não é usado nesta unidade.
- Testes da U13:
  - `test/features/account/` e `test/features/whatsapp/`;
  - `test/core/account/` (o novo `account_data_wiper_test.dart`);
  - `test/core/network/` (o novo `api_client_delete_body_test.dart` e os testes atuais do `ApiClient`);
  - `test/core/session/` (os novos `session_login_provider_test.dart` e `session_end_test.dart` e o `session_test.dart` atual);
  - `test/core/storage/` (o novo `preferences_wipe_pending_test.dart` e os atuais);
  - `test/core/routing/` (o novo `route_guard_account_deleted_test.dart` e o atual);
  - `test/core/observability/` (o novo `error_reporter_account_test.dart` e os atuais);
  - `test/core/provider_returns/`, `test/features/login/`, `test/features/subscription/` e `test/features/integrations/` (mudanças pequenas nessas áreas: provedor no `Session.save`, `clearAll` e `trailing`);
  - `test/app/` (a aba Conta e a rota `accountDeleted` deixam de abrir "Em breve");
  - `test/integration/u13_account_whatsapp_test.dart`.
- Antes de rodar, no `runmind-app-flutter`: `flutter pub get` e `make codegen` (gen-l10n, freezed, json_serializable e riverpod_generator, pelo Dart do Flutter):

```bash
cd ../runmind-app-flutter && flutter pub get && make codegen
```

## Como rodar só os testes da U13

Rode a partir da raiz do workspace (`runmid-app`), exatamente como está escrito.

**Prontidão do runner.** Etapa 1 do plano, antes do primeiro teste escrito antes:

```bash
cd ../runmind-app-flutter && flutter test test/core/runner_ready_test.dart
```

**Testes da U13.**

```bash
cd ../runmind-app-flutter && flutter test test/features/account test/features/whatsapp test/core/account test/core/network test/core/session test/core/storage test/core/routing test/core/observability test/core/provider_returns test/features/login test/features/subscription test/features/integrations test/app test/integration/u13_account_whatsapp_test.dart
```

**Durante cada passo RED/GREEN.** O mesmo comando pode ser rodado só com o arquivo da etapa, por exemplo:

```bash
cd ../runmind-app-flutter && flutter test test/features/account/domain/delete_account_test.dart
```

**Prova de privacidade isolada** (código da Apple, `walink`, token e telefone fora de log, Sentry e estado):

```bash
cd ../runmind-app-flutter && flutter test test/core/network/api_client_delete_body_test.dart test/features/account/data/account_api_test.dart test/features/whatsapp/data/whatsapp_api_test.dart test/core/observability/error_reporter_account_test.dart
```

**Cobertura dos testes da U13.** Comando à parte, sem aplicar o piso:

```bash
cd ../runmind-app-flutter && flutter test --coverage test/features/account test/features/whatsapp test/core/account test/core/network test/core/session test/core/storage test/core/routing test/core/observability test/core/provider_returns test/features/login test/features/subscription test/features/integrations test/app test/integration/u13_account_whatsapp_test.dart
```

## Metas de cobertura

- Piso do time: 60% das linhas (`team.md`, NFR5.8). É medido pelo Build and Test na suíte inteira do app montado, com `scripts/check_coverage.sh 60`; uma rodada só com os testes da U13 não julga esse piso. Se um comando desta unidade sair diferente de zero só por esse limite com todos os testes passando, isso é registrado com os resultados, não como teste falhando.
- Meta própria da unidade: `DeleteAccount`, `DeleteAccountController`, `WhatsAppController`, `AccountDataWiper`, `WalinkPolicy` e o ajuste de `Session.end`/`restore()` com caminhos de sucesso e de falha exercitados (performance-design e security-design).
- Nenhum limite é baixado para um passo passar.

## Dublês e simulações

- **Marcadores:** código da Apple `"apple-code-marcador-5521"`, telefone `"+5511987651234"`, token `"runmid-init-marcador-8830"`. Os testes de privacidade conferem que nenhum deles aparece em `Preferences`, `SecureStore`, `ErrorReporter`, eventos ou breadcrumbs do Sentry, `toString()` de estado, de pedido ou de erro; o telefone também não aparece em nenhum `Text` da tela.
- **`Reauthenticator`:** dublê que devolve `true` ou `false` por chamada, conta as chamadas, e cujo `takeRecentAppleAuthorizationCode()` devolve o código uma vez e depois `null` (como o `RecentAppleAuthorizationCode` da U2). Na integração, o `LoginReauthenticator` real com o dublê do `sign_in_with_apple`.
- **`Session`:** `Session.loginProvider` controlado pelo teste (`apple`, `google`, `null`); `Session.changes` emite `SessionEnded(deleted)` e `Authenticated`.
- **`FakeSecureStore`:** modo em que `clear()` lança, para a saída garantida de `Session.end`.
- **Abridores de link:** `InAppBrowser` e `ExternalLinkLauncher` com dublês que gravam a `Uri` e o `LaunchMode`; nenhum navegador real é aberto.
- **Versão e build:** `installedVersionProvider` e `installedBuildNumberProvider` sobrescritos (`1.2.3` e `45`).
- **Servidor simulado:** `DELETE /api/v1/users/me` com 200 `{status: deleted}`, 401 `{code: REAUTH_REQUIRED}` (uma vez e duas vezes seguidas), 500, sem conexão e timeout; `POST /api/v1/whatsapp/init-token` com `walink` válido, de outro host e de `http://`; `GET /api/v1/whatsapp/device` com o aparelho (número completo), com `unlinked_at` preenchido e 404 `{code: DEVICE_NOT_FOUND}`; `DELETE /api/v1/whatsapp/device` com 200 `{status: unlinked}`, 401 `REAUTH_REQUIRED` e 500.

## Dados de teste

- Fixtures JSON em `test/features/account/fixtures/` (resposta 200 da exclusão, 401 `REAUTH_REQUIRED`) e `test/features/whatsapp/fixtures/` (`init-token`, aparelho vinculado, aparelho desvinculado, 404). JWTs de teste pelo `test/helpers/test_jwt.dart`. Nenhum dado real de corredor; nenhum segredo.
