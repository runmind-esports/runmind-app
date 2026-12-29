# Instruções de teste — U2 u2-login

## Framework e configuração

- Ferramentas:
  - `flutter_test` para unidade e widget;
  - `mocktail` para dublês das interfaces de `domain/` (`AuthRepository`, `AppleIdentityGateway`) e da `Session` nos testes de controller;
  - `http_mock_adapter` para o servidor dio simulado, pelo `test/helpers/mock_server.dart` da U1;
  - `fake_async` para os 5 min do fluxo pendente, os 30 s da troca e a validade de 5 min do código Apple recente.
- Pacote novo no `pubspec.yaml`: só o de produção da Etapa 3 (`sign_in_with_apple`, versão exata). O `crypto` 3.0.7 já está (U12). Nenhum pacote de teste novo.
- Testes de integração: ficam em `test/integration/` e usam o `AppHarness` da U1, com o `FakeWebAuth`, o `FakeAppLinks`, o `FakeBrowserLauncher` e o `FakeAppleIdentityGateway`. O pacote `integration_test` (aparelho) não é usado nesta unidade; o roteiro de NFR4.7 e o `adb shell pm get-app-links` ficam para a rodada em aparelho.
- Testes da U2:
  - `test/features/login/data/`, `test/features/login/domain/`, `test/features/login/presentation/` (inclusive os 8 testes da U1 que a Etapa 2 move de `test/features/login/`);
  - `test/core/config/build_config_test.dart`;
  - `test/core/network/api_client_unauthenticated_test.dart`, mais o `api_client_test.dart` da U1 e o `api_client_cancel_test.dart` da U10, que precisam continuar verdes;
  - `test/core/provider_returns/` (os 9 testes da U1 e os dois arquivos novos);
  - `test/core/observability/error_reporter_login_test.dart`, mais os testes do `error_reporter.dart` da U1, da U10 e da U12;
  - `test/integration/u2_login_test.dart`, mais `u1_login_chat_test.dart` e `u1_session_refresh_test.dart`, que abrem o L1;
  - `test/app/app_shell_test.dart`, porque o menu C9 ganha "Sair" e a casca abre o L1.
- Antes de rodar, no `runmind-app-flutter`: `flutter pub get` (depois da Etapa 3) e `make codegen` (gen-l10n, freezed, json_serializable e riverpod_generator, pelo Dart do Flutter; o `dart` do PATH é de outro SDK):

```bash
cd ../runmind-app-flutter && flutter pub get && make codegen
```

## Como rodar só os testes da U2

Rode a partir da raiz do workspace (`runmid-app`), exatamente como está escrito.

**Prontidão do runner.** Etapa 1 do plano, antes do primeiro teste escrito antes:

```bash
cd ../runmind-app-flutter && flutter test test/core/runner_ready_test.dart
```

**Testes da U2.** As pastas `test/core/network`, `test/core/observability` e `test/core/provider_returns` entram inteiras para que os testes da U1, da U10 e da U12 sobre os arquivos alterados rodem junto:

```bash
cd ../runmind-app-flutter && flutter test test/features/login test/core/config test/core/network test/core/observability test/core/provider_returns test/integration/u2_login_test.dart test/integration/u1_login_chat_test.dart test/integration/u1_session_refresh_test.dart test/app/app_shell_test.dart
```

**Durante cada passo RED/GREEN.** O mesmo comando pode ser rodado só com o arquivo da etapa, por exemplo:

```bash
cd ../runmind-app-flutter && flutter test test/core/provider_returns/provider_returns_https_test.dart
```

**Cobertura dos testes da U2.** Fica num comando separado e não aplica o piso:

```bash
cd ../runmind-app-flutter && flutter test --coverage test/features/login test/core/config test/core/network test/core/observability test/core/provider_returns test/integration/u2_login_test.dart test/integration/u1_login_chat_test.dart test/integration/u1_session_refresh_test.dart test/app/app_shell_test.dart
```

**Checagem de segredos.** Também é um comando à parte; ele não roda teste e confere que nenhum `client_secret` entrou no app (NFR2.6):

```bash
cd ../runmind-app-flutter && make secrets
```

## Metas de cobertura

- **Piso do time:** 60% de linhas no app Flutter (`team.md`; substitui os 80% do escopo `mvp`), checado por `./scripts/check_coverage.sh 60`.
  - O piso vale para a suíte inteira do projeto montado. Quem mede é o Build and Test, com o comando de verificação da intent: `cd ../runmind-app-flutter && flutter analyze && flutter test --coverage && ./scripts/check_coverage.sh 60`.
  - Uma rodada só dos testes da U2 não julga o piso.
- **Meta própria:** a U2 não tem. Nenhum limite de cobertura é alterado.

## Dublês

- **Navegador e links:**
  - `FakeWebAuth` e `FakeAppLinks` da U1 (`test/helpers/fake_links.dart`), para o Google e para entregar os links `https` de retorno, inclusive como link inicial no arranque a frio;
  - `FakeBrowserLauncher` (novo, no mesmo arquivo): guarda cada URL aberta e devolve `true` ou `false` conforme o teste; os testes leem dele o `state` e o `code_challenge` da URL;
  - o `AppHarness` sempre os usa, então nenhum teste abre navegador de verdade.
- **Apple:** `FakeAppleIdentityGateway` (novo, em `test/helpers/fake_links.dart`): devolve uma `AppleCredential` de teste, lança `AppleAuthorizationCancelled` ou outro erro, e guarda o `nonce` com hash que recebeu. No `sign_in_with_apple_gateway_test.dart`, a função do plugin é um dublê passado por construtor.
- **Domínio e controllers:** `AuthRepository`, `AppleIdentityGateway` e os usecases, dublês (`mocktail`) nos testes de domínio e dos controllers. O `AuthRepository` dublê dos testes de NFR9.2 falha se for chamado antes do retorno do provedor.
- **Servidor simulado:** `LoginApi` e `ApiAuthRepository` usam o `MockService` do `runmid-api` simulado (`https://runmid.test`), com contagem de chamadas a `/api/v1/auth/strava`, `/api/v1/auth/garmin`, `/api/v1/auth/apple` e `/api/v1/auth/google`, e conferência do cabeçalho `Authorization`.
- **Sessão e armazenamento seguro:** `Session` real sobre o `FakeSecureStore` da U1, para conferir tokens e fluxo pendente gravados depois de cada fim; `RefreshClient` dublê que conta as renovações (Etapa 5).
- **`ErrorReporter`:** os testes leem os eventos depois do `beforeSend`, como no `error_reporter_test.dart` da U1, e procuram os valores de teste abaixo.
- **Tempo e aleatório:** relógio injetado no `ProviderReturns` e no `RecentAppleAuthorizationCode`; `Random` injetado no `OAuthSecrets`. Nenhum teste espera de verdade.
- **Plataforma:** `debugDefaultTargetPlatformOverride` (iOS ou Android) nos testes que dependem dela, sempre desfeito no `tearDown`.

## Dados de teste

- **Configuração:** `STRAVA_CLIENT_ID` `165299`, `GARMIN_CLIENT_ID` `garmin-client-test`, `WEB_ORIGIN` `https://runmind.test`; e `https://staging.runmind.test` para o teste de host de outro sabor.
- **Retornos:**
  - `https://runmind.test/auth/strava/callback?code=STRAVA-CODE-TESTE&state=<state do fluxo>`;
  - `https://runmind.test/auth/garmin/callback?code=GARMIN-CODE-TESTE&state=<state do fluxo>`;
  - variantes com `error=access_denied`, sem `state`, com `state` trocado, sem `code`, com host de staging e com o caminho `/auth/strava/callbackx`.
- **PKCE:** o vetor do Apêndice B da RFC 7636 (`dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk` → `E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM`).
- **Apple:** `identityToken` `apple-id-token-TESTE`, `authorizationCode` `apple-auth-code-TESTE`, `nonce` gerado pelo `Random` injetado, `givenName` `Ana` só no primeiro login.
- **Respostas do servidor:**
  - 200 `AuthResponse` com JWT de teste dos helpers da U1 (`test/helpers/test_jwt.dart`), com `sub` `runner-1` e, para a reautenticação, `runner-2`, e com um e-mail de teste no JWT;
  - 200 do Strava com `athlete` e campos a mais;
  - 401 `INVALID_APPLE_TOKEN`, 503 `APPLE_UNAVAILABLE`, 400 `INVALID_INPUT` e 503 genérico no `/auth/strava`, todos no formato `{error, code}` do contrato 1.
- **Marcadores de vazamento:** `STRAVA-CODE-TESTE`, `GARMIN-CODE-TESTE`, o `state`, o `verifier`, o `nonce`, `apple-id-token-TESTE`, `apple-auth-code-TESTE` e o e-mail de teste são procurados nos eventos do Sentry, nos breadcrumbs e no `toString()` dos modelos.
- **Sessão:** JWTs de teste dos helpers da U1, nunca tokens reais. Nenhum teste chama serviço real, provedor real ou rede.
