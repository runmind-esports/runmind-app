# Plano de geração de código — U2 u2-login

## Summary

- Builds: o login completo do app Flutter: Strava (com `state`), Garmin (PKCE S256) e Sign in with Apple (só iOS) ao lado do Google da U1, com retorno por Universal Link/App Link `https://<WEB_ORIGIN>/auth/{strava,garmin}/callback`, L4 com [ Cancelar ], L6 única com [ Tentar de novo ], limite de 5 min, Sair com confirmação e o `Reauthenticator` do contrato 7 (com `takeRecentAppleAuthorizationCode()` para a U13); antes disso, reorganiza `lib/features/login/` em `data/` / `domain/` / `presentation/` sem mudar o comportamento, e começa por uma fatia mínima de ponta a ponta com o Strava
- Touches: `../runmind-app-flutter` — reorganiza `lib/features/login/` e `test/features/login/` em camadas; cria `lib/core/auth/reauthenticator.dart`, `android/app/src/prod/AndroidManifest.xml` e `android/app/src/staging/AndroidManifest.xml`; ajusta `pubspec.yaml`/`pubspec.lock` (`sign_in_with_apple` com versão exata), `env/*.example.json`, `lib/core/config/build_config.dart`, `lib/core/network/api_client.dart`, `lib/core/provider_returns/{pending_provider_flow,provider_returns,link_sources}.dart`, `lib/core/observability/error_reporter.dart`, `lib/app/{startup,route_screens,app,app_shell}.dart`, `lib/core/l10n/arb/app_{pt,en}.arb`, `test/helpers/{app_harness,fake_links}.dart`; nada em `ios/`, nada no backend
- Tests: cerca de 126 testes novos — 100 de unidade da lógica (escritos antes, falhando primeiro), 5 de caracterização do Google na reorganização, 17 de widget das telas (depois) e 4 de integração com servidores e links simulados; mais os 8 testes atuais do login, que só mudam de pasta
- Adds: 1 elemento de dados que nada no desenho da U2 pede: o código de autorização Apple recente (`RecentAppleAuthorizationCode`); see Assumptions

Fontes: `functional-design/functional-spec.md` (configuração por sabor, Fluxos 1 a 7, máquina de estados, casos de borda), `frontend-components.md` e `functional-design-questions.md` (Q1: "B", client ID `165299`); `nfr-requirements/` (performance, security, tech-stack-decisions); `nfr-design/` (logical-components, performance-design, security-design); `infrastructure-design/` (infrastructure-specification, monitoring-design, cicd-pipeline); `inception/contract-design/contract-summary.md` (contratos 1, 4, 5, 6 e 7; "Endpoints existentes": `/auth/strava` e `/auth/garmin`; "Erros, tempos limite e repetição"); `inception/units-generation/unit-of-work.md` (U2) e `unit-of-work-story-map.md` (US2.1: U1, U2, U3, U5; ordem 1. Strava, 2. Garmin, 3. Apple, 4. Erros e 5 minutos, 5. Sair, 6. Reautenticação); `inception/requirements-analysis/requirements.md` (FR2.1, FR2.3–FR2.5, FR2.7, FR2.9, FR2.10, FR8.5, C-R2); o Testing Contract do time (no fim deste arquivo); `project.md` (camadas em todas as features do Flutter, com `login/` reorganizada na U2; walking skeleton em cada capacidade; referência visual "Runmind Android: fluxo de telas", L1, L4 e L6).

Código conferido em 28/dez/2026, só leitura:
- `runmind-app-flutter`: `lib/features/login/{login_api,login_controller,login_screen}.dart` (plano, só Google; chaves `login.google`, `login.connecting`, `login.cancel`), `lib/core/provider_returns/{pending_provider_flow,provider_returns,link_sources}.dart` (`ProviderKind` já tem `strava` e `garmin`; `handleLink` só aceita `runmind://oauth/callback`; `_release` síncrono; `browserCloseGrace`), `lib/core/session/{session,session_tokens,jwt_profile}.dart` (`save`, `signOut`, `UserProfile.sub`), `lib/core/network/{api_client,api_error}.dart` (com o `cancel:` e o `callerCancelReason` da U10), `lib/core/observability/error_reporter.dart` (`reportFailure`, lista de tags `failure.*` da U10 e da U12), `lib/core/config/build_config.dart`, `env/*.example.json`, `lib/core/providers.dart`, `lib/app/{startup,route_screens,app,app_shell,router}.dart`, `lib/core/design_system/confirm_dialog.dart`, `lib/core/l10n/arb/app_pt.arb`, `pubspec.yaml` (`crypto: 3.0.7` já está, da U12; sem `sign_in_with_apple`), `scripts/check_secrets.sh` (já procura `client_secret`), `ios/Runner/Runner-{prod,staging}.entitlements` (já com `com.apple.developer.applesignin` e `applinks:runmind.com.br` / `applinks:staging.runmind.com.br`), `android/app/src/main/AndroidManifest.xml` (só `runmind://oauth`, `autoVerify="false"`; `android/app/src/{prod,staging}/` só com `google-services.json.placeholder`), `test/features/login/*`, `test/core/provider_returns/provider_returns_test.dart`, `test/helpers/{app_harness,fake_links}.dart`, `test/integration/u1_login_chat_test.dart`;
- `runmid-api`: `internal/appleauth/adapters/{dto,handler}.go` (`/auth/apple` exige `identityToken`, `authorizationCode` e `nonce`; códigos `INVALID_INPUT` 400, `INVALID_APPLE_TOKEN` 401, `APPLE_UNAVAILABLE` 503), `internal/appleauth/usecases/sign_in.go` (não troca o `authorizationCode`), `internal/user/adapters/dto.go` (`DeleteAccountRequest.appleAuthorizationCode`, Change Request da U3) e `internal/user/usecases/delete_account.go` (revoga o grant da Apple com o código, antes de apagar a conta);
- `runmid-app`: `src/features/strava/utils/oauth.ts` e `src/features/garmin/utils/oauth.ts` (parâmetros da URL de cada provedor).

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, em `main`, push direto (`team.md`). Commits no formato `tipo(u2-NN): descrição (IDs)`, só com `git add` de caminhos explícitos. **Nenhuma mudança no backend** (C-T1): o app usa `/auth/strava`, `/auth/garmin` e o `/auth/apple` da U3 como estão. **iOS:** nenhuma etapa toca `ios/`. Os entitlements dos dois sabores já têm Sign in with Apple e Associated Domains; as mudanças não commitadas do usuário em `Podfile.lock`, `project.pbxproj`, `Info.plist`, `AppDelegate.swift`, `prod.xcscheme`, `AppFrameworkInfo.plist` e nas pastas `swiftpm/` ficam como estão (ver "Pontos para o usuário decidir", item 6). **Android:** só os dois manifestos novos por sabor (Etapa 17); o `android/app/src/main/AndroidManifest.xml`, com a mudança não commitada da U10, não é tocado. **Features das outras unidades:** `lib/features/{events,subscription,consumption}/` não são tocadas.

## Estrutura da feature

```
lib/features/login/
  login_providers.dart               composição: data/ → interfaces de domain/; reauthenticator e código Apple recente no nível do app
  domain/
    login_provider.dart              LoginProvider (enum google, strava, garmin, apple) e a ordem por plataforma
    sign_in_outcome.dart             SignInOutcome (freezed, sealed), LoginStage, LoginErrorClass
    auth_repository.dart             interface AuthRepository
    apple_identity.dart              interface AppleIdentityGateway, AppleCredential, AppleAuthorizationCancelled
    oauth_secrets.dart               OAuthSecrets: state, code_verifier, code_challenge, nonce e hash (Random.secure injetado)
    oauth_urls.dart                  OAuthUrls: URL do Strava e do Garmin, redirect_uri por WEB_ORIGIN
    recent_apple_code.dart           RecentAppleAuthorizationCode (memória, 5 min, uma retirada)
    usecases/sign_in_with_google.dart
    usecases/sign_in_with_strava.dart  (StravaAuth do desenho)
    usecases/sign_in_with_garmin.dart  (GarminAuth)
    usecases/sign_in_with_apple.dart   (AppleAuth)
    usecases/sign_out.dart
  data/
    auth_dtos.dart                   AuthResponseDto, StravaExchangeDto, GarminExchangeDto, AppleExchangeDto (json_serializable)
    login_api.dart                   LoginApi: google (U1), strava, garmin, apple pelo runmidApiProvider
    auth_repository_impl.dart        ApiAuthRepository
    sign_in_with_apple_gateway.dart  único arquivo que importa sign_in_with_apple
  presentation/
    login_state.dart                 LoginState (freezed, sealed): ready, atProvider, exchanging, failed
    login_controller.dart            LoginController (Riverpod)
    login_screen.dart                LoginScreen (L1, L4, L6)
    reauthenticator_impl.dart        LoginReauthenticator (contrato 7)
    reauth_state.dart                ReauthState (freezed)
    reauth_sheet.dart                ReauthSheet e ReauthSheetHost
    sign_out_action.dart             SignOutAction (ConfirmDialog → Session.signOut)
    widgets/provider_button.dart
    widgets/processing_view.dart     (L4)
    widgets/login_error_view.dart    (L6)

lib/core/auth/reauthenticator.dart   interface Reauthenticator (contrato 7) e reauthenticatorProvider, para a U13 não importar a feature de login
```

Testes espelham em `test/features/login/{data,domain,presentation}/` e `test/core/{auth,config,network,observability,provider_returns}/`. Domínio e controllers são testados com dublês (`mocktail`) das interfaces de `domain/`; `data/` é testada com o servidor dio simulado (`test/helpers/mock_server.dart`) e, no `SignInWithAppleGateway`, com a função do plugin recebida por construtor. Dublês novos em `test/helpers/fake_links.dart`: `FakeBrowserLauncher` (registra a URL e o modo de abertura) e `FakeAppleIdentityGateway`.

## Elementos de dados

Nada é gravado fora do armazenamento seguro, e só o fluxo pendente é gravado (security-design). `nonce`, `identityToken`, `authorizationCode` e tokens ficam em memória.

- **`PendingProviderFlow`** (`lib/core/provider_returns/pending_provider_flow.dart`, freezed + JSON no armazenamento seguro; contrato 6, tech-stack-decisions "Blocos da U1", security-design "O fluxo pendente ampliado"): ganha três campos opcionais: `state` (`String?`, Strava e Garmin, NFR2.1), `pkceVerifier` (`String?`, Garmin, NFR2.2) e `expectedSub` (`String?`, reautenticação, NFR2.7). `toString()` passa a devolver só `provider`, `purpose` e as datas (NFR2.5). Um fluxo gravado pela U1, sem os três campos, continua legível.
- **`ProviderReturn`** (`provider_returns.dart`; performance-design "Uma porta só", security-design "Reautenticação"): duas variantes novas: `ReturnCode(String code)`, para Strava e Garmin (o `ProviderReturns` não grava sessão nesses casos), e `ReturnDifferentAccount()`, para o Google com `expectedSub` diferente. `ReturnCode.toString()` não leva o `code`.
- **`ReturnRejection`** ganha `differentAccount`, `stateMismatch`, `providerError` e `wrongHost` (security-design, "Casamento do retorno https"; só o motivo pode ser relatado).
- **`OrphanReturn`** (`provider_returns.dart`; performance-design "Arranque a frio"): `(PendingProviderFlow flow, ReturnCode code)`, emitido em `Stream<OrphanReturn> orphanReturns` quando um retorno aceito chega sem ninguém esperando.
- **`BuildConfig`** (`lib/core/config/build_config.dart`; functional-spec "Configuração por sabor", NFR2.6): `stravaClientId` (`String`, chave `STRAVA_CLIENT_ID`), `garminClientId` (`String`, `GARMIN_CLIENT_ID`), `webOrigin` (`Uri`, `WEB_ORIGIN`, só `https://`). Obrigatórios; o arranque falha nomeando a chave.
- **`LoginProvider`** (`domain/login_provider.dart`; Fluxo 1): `google`, `strava`, `garmin`, `apple`; `loginProviders(TargetPlatform)` devolve Google, Strava, Garmin e, só no iOS, Apple por último (NFR2.9).
- **`SignInOutcome`** (freezed, sealed; máquina de estados): `signedIn(SessionTokens tokens)`, `sessionSaved()` (Google, que o `ProviderReturns` já grava), `cancelled()`, `failed(LoginStage stage, LoginErrorClass errorClass, int? status)`, `differentAccount()`. **`LoginStage`** (enum): `atProvider`, `exchanging` (NFR8.1). **`LoginErrorClass`** (enum): as variantes de `ApiError` (`noConnection`, `timeout`, `server`, `rateLimited`, `unauthorized`, `invalid`, `upgradeRequired`, `reauthRequired`), `expired`, `providerError`, `rejected` (NFR8.1).
- **`OAuthSecrets`** (`domain/oauth_secrets.dart`; NFR2.1–NFR2.3, security-design "Aleatório"): `newState()` e `newVerifier()` com 32 bytes do `Random.secure()` em base64url sem `=` (43 caracteres); `challengeFor(verifier)` = base64url sem `=` do SHA-256 (`crypto`); `newNonce()` (32 bytes) e `nonceHash(nonce)` = SHA-256 em hex. O `Random` é recebido por construtor para os testes.
- **`AppleCredential`** (`domain/apple_identity.dart`; contrato 1): `identityToken` (`String`), `authorizationCode` (`String`), `givenName` (`String?`), `familyName` (`String?`). `toString()` sem os dois primeiros.
- **`RecentAppleAuthorizationCode`** (`domain/recent_apple_code.dart`; ver Assumptions): `code` (`String`) e `obtainedAt` (`DateTime`), em memória, com `take()` que devolve o código uma vez e só até 5 min depois de `obtainedAt`.
- **DTOs** (`data/auth_dtos.dart`, json_serializable, campos desconhecidos ignorados, contrato "Mudanças que acrescentam"): `StravaExchangeDto` (`code`), `GarminExchangeDto` (`code`, `codeVerifier`, `redirectUri`), `AppleExchangeDto` (`identityToken`, `authorizationCode`, `nonce`, `givenName?`, `familyName?`; nomes ausentes não entram no JSON), `AuthResponseDto` (`accessToken`, `refreshToken`, `expiresIn`, `tokenType`, `user.username`; `athlete` e os outros campos de `user` são ignorados). `AuthResponseDto` vira `SessionTokens`; o `username` final vem do JWT na `Session.save` (U1).
- **`LoginState`** (freezed, sealed; frontend-components `LoginController`, performance-design "Estado do login"): `ready()`, `atProvider(LoginProvider p)`, `exchanging(LoginProvider p)`, `failed(LoginProvider p)`.
- **`ReauthState`** (freezed; Fluxo 7): `closed()`, `open(LoginState login, bool differentAccount)`.

## Etapas

### Prontidão e reorganização da feature

- [x] **Etapa 1 — Prontidão dos testes.** No `runmind-app-flutter`, rodar `make codegen` e o comando de prontidão de `unit-test-instructions.md` (`flutter test test/core/runner_ready_test.dart`) e anotar que executa. Conferir e anotar no diário que as peças de que a U2 depende estão na árvore: `ApiClient.get/post(..., cancel:)`, `callerCancelReason`, `ErrorReporter.reportFailure` com as tags `failure.*`, `crypto: 3.0.7` no `pubspec.yaml`, e que `flutter test test/features/login test/core/provider_returns test/integration/u1_login_chat_test.dart` está verde antes de qualquer mudança. Sem commit. (Testing Contract: runner verificado antes do primeiro teste)
- [x] **Etapa 2 — Reorganizar `lib/features/login/` em camadas, sem mudar o comportamento** (`project.md`: `login/` é reorganizada na U2). Só o Google da U1, igual a hoje:
  - `login_api.dart` → `data/login_api.dart` (mesma classe `LoginApi` e mesmo `loginApiProvider`);
  - `data/auth_repository_impl.dart` (novo): `ApiAuthRepository implements AuthRepository`, com `googleAuthorizationUrl()` repassando ao `LoginApi`;
  - `domain/auth_repository.dart` (novo): `abstract interface class AuthRepository { Future<Result<Uri>> googleAuthorizationUrl(); }` (as trocas entram na Etapa 11);
  - `domain/usecases/sign_in_with_google.dart` (novo): o que hoje está no `LoginController.signInWithGoogle` (pedir a URL, `register(google, login)`, `open`, traduzir o `ProviderReturn`), devolvendo um resultado com os mesmos três casos de hoje (aceito/cancelado → sem aviso; expirado/falha → erro; erro de rede → `offline`);
  - `login_controller.dart` → `presentation/login_controller.dart`, chamando o usecase; `LoginState`, `LoginStatus` e `LoginNotice` iguais;
  - `login_screen.dart` → `presentation/login_screen.dart`, igual (mesmas chaves `login.google`, `login.connecting`, `login.cancel`);
  - `login_providers.dart` (novo): `authRepositoryProvider` e `signInWithGoogleProvider`;
  - `lib/app/route_screens.dart`: só o caminho do `import` da `LoginScreen`.

  Testes: `test/features/login/login_controller_test.dart` → `test/features/login/presentation/login_controller_test.dart` e `login_screen_test.dart` → `test/features/login/presentation/login_screen_test.dart`, só com os `import` ajustados (8 testes, sem mudar asserção). Testes de caracterização (5), em `test/features/login/domain/sign_in_with_google_test.dart`, escritos contra o comportamento que já existe e verdes desde o primeiro passo (não há RED numa reorganização): URL pedida e um fluxo aberto; retorno aceito → sem aviso; cancelado → sem aviso; expirado → erro; sem rede na URL → `offline` sem abrir o navegador. `flutter test test/features/login test/core/provider_returns test/integration test/app/app_shell_test.dart` verde, `flutter analyze` sem erro e nenhum arquivo plano sobrando em `lib/features/login/`. Commit `refactor(u2-02): split login into data/domain/presentation layers with no behavior change (FR2.2)`. (FR2.2, `project.md`)
- [x] **Etapa 3 — Pacote `sign_in_with_apple` com versão exata** (tech-stack-decisions "Bibliotecas novas"). No `pubspec.yaml`, sem `^`, a versão estável mais recente do `sign_in_with_apple` no pub.dev no dia, anotada no commit e no comentário de dependências do `pubspec.yaml`. Rodar `flutter pub get` e conferir no cache do pub: plataforma iOS mínima ≤ 15.0; `minSdk` do lado Android ≤ 28; a restrição `flutter:`/`sdk:` atendida pelo `environment` atual (`>=3.44.0` / `^3.10.4`), sem subir o `environment`. O `crypto` já está fixado em 3.0.7 (U12) e serve para SHA-256; nenhum outro pacote. Se alguma conferência falhar, parar e avisar (não trocar de versão nem subir o `environment` por conta própria). Commit só de `pubspec.yaml` e `pubspec.lock`: `build(u2-03): pin sign_in_with_apple <versão> (FR2.4, NFR1.1)`. Nenhum `pod install` nem build iOS nesta etapa. (FR2.4, NFR1.1)

Cada etapa de lógica abaixo tem dois commits: `test(u2-NN): add failing tests … (RED)`, com a saída do `flutter test` falhando anotada no diário, e `feat(u2-NN): … (GREEN)`.

### Fatia mínima de ponta a ponta — login com Strava (walking skeleton da capacidade)

- [x] **Etapa 4 — Tocar em "Entrar com Strava", voltar pelo link `https` e cair no chat.** A menor fatia que liga L1 → `LoginController` → `SignInWithStrava` → `ProviderReturns.register(strava, login, state:)` → navegador do sistema → `https://<WEB_ORIGIN>/auth/strava/callback?code&state` → `POST /api/v1/auth/strava` → `Session.save` → guarda de rotas → chat, antes do detalhe (`project.md`, Mandated; performance-design "Fatia mínima primeiro": o primeiro passo é só o Strava). Cria, já nas camadas finais e só com o caminho feliz:
  - `lib/core/config/build_config.dart`: `STRAVA_CLIENT_ID`, `GARMIN_CLIENT_ID` e `WEB_ORIGIN` lidos e obrigatórios (a validação completa vem na Etapa 6); `env/staging.example.json` e `env/prod.example.json` com as três chaves (ver item 2 dos pontos); `test/helpers/app_harness.dart` com os três valores de teste (`WEB_ORIGIN` = `https://runmind.test`);
  - `lib/core/provider_returns/link_sources.dart`: `abstract interface class BrowserLauncher { Future<bool> open(Uri url); }` e `ExternalBrowserLauncher` (`launchUrl(url, mode: LaunchMode.externalApplication)`, nunca WebView, NFR2.8);
  - `lib/core/provider_returns/pending_provider_flow.dart`: campo `state`;
  - `lib/core/provider_returns/provider_returns.dart`: `register(..., {String? state})`; `openExternal(flow, url)`; `handleLink` aceita `https://<host do WEB_ORIGIN>/auth/strava/callback` com fluxo `strava/login` e `state` igual e completa com `ReturnCode(code)`;
  - `domain/`: `login_provider.dart`, `sign_in_outcome.dart`, `oauth_secrets.dart` (`newState`), `oauth_urls.dart` (`stravaAuthorizeUrl`), `auth_repository.dart` (`exchangeStrava(code)`), `usecases/sign_in_with_strava.dart`;
  - `data/`: `auth_dtos.dart` (`StravaExchangeDto`, `AuthResponseDto`), `login_api.dart` (`strava`), `auth_repository_impl.dart` (`exchangeStrava`);
  - `presentation/login_controller.dart`: `start(LoginProvider.strava)` com `atProvider` → `exchanging` → `Session.save`; `presentation/login_screen.dart`: botão `login.strava` depois do Google;
  - `lib/app/startup.dart`: o `ProviderReturns` recebe `webOrigin: config.webOrigin` e `browser: const ExternalBrowserLauncher()`; `startApp` ganha o parâmetro `BrowserLauncher browser` para os testes.

  Testes de unidade, antes (3): `handleLink` com o link `https` do Strava, fluxo pendente e `state` igual completa com `ReturnCode`; `SignInWithStrava` abre a URL com `client_id`, `redirect_uri` `https://runmind.test/auth/strava/callback`, `response_type=code`, `scope=read,activity:read_all` e `state`, e com `ReturnCode` chama `exchangeStrava` uma vez e devolve `signedIn`; `LoginController.start(strava)` sai de `ready` para `atProvider(strava)` e, com `signedIn`, grava a sessão. Depois da tela, teste de integração (1) em `test/integration/u2_login_test.dart` com o `AppHarness`: L1 → tocar `login.strava` → o `FakeBrowserLauncher` recebeu a URL do Strava → o `FakeAppLinks` entrega `https://runmind.test/auth/strava/callback?code=STRAVA-CODE-TESTE&state=<state do fluxo>` → o `runmid-api` simulado responde 200 `AuthResponse` a `POST /api/v1/auth/strava` com `{code}` → chat.

  Rastreia AC2.1.2, FR2.3, FR8.5, NFR4.7 (lado do código; o roteiro em aparelho é o item 1 dos pontos).

### Lógica do login, com teste escrito antes (falha primeiro, passa depois)

- [x] **Etapa 5 — `ApiClient` com chamadas sem sessão** (`lib/core/network/api_client.dart`; contrato 1 "não repete sozinho", performance-design "Sem repetição automática"). Achado na conferência do código: com uma sessão aberta (reautenticação), um 401 de `/auth/apple` (`INVALID_APPLE_TOKEN`) hoje passaria pela renovação única e pela repetição, e um segundo 401 encerraria a sessão. `get`/`post` ganham `bool authenticated = true`; com `false`: nenhum `Authorization`, um 401 vira `ApiError.invalid(code: <code do corpo> ?? 'http_401')` sem renovar, sem repetir e sem tocar a `Session`; o resto (prazo de 30 s, `cancel:` do chamador, 426, 5xx) fica igual. Testes antes (4), em `test/core/network/api_client_unauthenticated_test.dart`: sem `Authorization` mesmo com sessão; 401 `INVALID_APPLE_TOKEN` → `invalid(INVALID_APPLE_TOKEN)` com 1 chamada e nenhuma ao `refresh`; a sessão continua `Authenticated` depois desse 401; `cancel` do chamador → `noConnection` e a sessão intacta. O `api_client_test.dart` da U1 e o `api_client_cancel_test.dart` da U10 continuam verdes. (NFR4.2, NFR2.7)
- [x] **Etapa 6 — `BuildConfig` completo** (NFR2.6). `WEB_ORIGIN` só `https://` com host; `STRAVA_CLIENT_ID` e `GARMIN_CLIENT_ID` sem espaço e não vazios; `BuildConfig.fromEnvironment` lê as três. Testes antes (4), somados aos 5 de `test/core/config/build_config_test.dart`: cada uma das três chaves ausente nomeia a chave; `WEB_ORIGIN` `http://` é recusado; os três valores lidos de um mapa válido. (NFR2.6)
- [x] **Etapa 7 — `ProviderReturns` completo** (`lib/core/provider_returns/`; security-design "Casamento do retorno https" e "Reautenticação"; performance-design "Retorno https e arranque a frio").
  - `PendingProviderFlow` com `state`, `pkceVerifier` e `expectedSub` e `toString()` sem eles;
  - `register(provider, purpose, {state, pkceVerifier, expectedSub})`;
  - `handleLink`, na ordem do security-design: `https`, host igual ao do `webOrigin` (sem subdomínio extra) e caminho exato em `{/auth/strava/callback, /auth/garmin/callback}`, senão `notACallback` (`wrongHost` para host de outro sabor); fluxo do provedor do caminho com `purpose == login`, senão `noFlow`; 5 min, senão `expired`; `error=` na consulta → `ReturnFailed` (`providerError`); `state` presente e igual, comparado em tempo constante, senão `stateMismatch`; `code` presente, senão `missingParameter`; aceito, `_release` síncrono e `ReturnCode(code)` para quem abriu, ou `orphanReturns` quando ninguém espera (arranque a frio);
  - Google com `expectedSub`: confere o `sub` do JWT antes de gravar; diferente → `ReturnDifferentAccount` e `differentAccount`, nada gravado;
  - `openExternal`: abre pelo `BrowserLauncher`; `false` → `ReturnFailed`; o fim continua pelo link, pelo [ Cancelar ] (`cancel()`) ou pelos 5 min.

  Testes antes (16):
  - `test/core/provider_returns/provider_returns_https_test.dart` (10): aceito; sem fluxo; fluxo de outro provedor; `connect` em vez de `login`; expirado; `state` diferente; `state` faltando; `code` faltando; host de staging no sabor prod; caminho `/auth/strava/callbackx`;
  - `test/core/provider_returns/provider_returns_flow_test.dart` (6): `state` e `verifier` gravados no armazenamento seguro e restaurados no `init()`, com o link inicial saindo em `orphanReturns`; dois `handleLink` iguais → um `ReturnCode`; depois de sucesso, cancelamento, erro e 5 min (`fake_async`) `readPendingFlow()` é `null`; Google com `expectedSub` igual grava a sessão; diferente → `ReturnDifferentAccount` e nada gravado; `openExternal` chama o lançador com a URL e o retorno `false` termina em `ReturnFailed`.

  Os 9 testes de `provider_returns_test.dart` da U1 continuam verdes. Rastreia AC2.1.2, AC2.1.4, NFR2.1, NFR2.2, NFR2.4, NFR2.7, NFR2.8, NFR4.3, NFR4.4, NFR4.5.
- [x] **Etapa 8 — `ErrorReporter` para o login** (`lib/core/observability/error_reporter.dart`; security-design "Nada sensível sai do aparelho" e "Relatório de erro e rollout"). Padrão novo na rede segura: `https://<qualquer host>/auth/(strava|garmin)/callback` com o que vier depois → `[removido]`; breadcrumbs HTTP de `/auth/strava`, `/auth/garmin` e `/auth/apple` sem consulta e sem corpo (já sem consulta hoje; o teste prova); `_allowedTags` ganha só `failure.provider` e `failure.stage` [ver item 4 dos pontos]. O evento é `ErrorReporter.reportFailure('login_failed', tags: {failure.provider, failure.stage, failure.variant, failure.status?})`. Testes antes (5), em `test/core/observability/error_reporter_login_test.dart`: URL de callback com `code` e `state` sai como `[removido]` na mensagem e no valor da exceção; breadcrumb de `/auth/apple` sem consulta; `failure.provider` e `failure.stage` passam pelo `beforeSend`; um evento montado com os valores de teste de `code`, `state`, `verifier`, `nonce`, `identityToken`, `authorizationCode` e um e-mail não leva nenhum deles; tag fora da lista continua sumindo. Os testes do `error_reporter` da U1, da U10 e da U12 continuam verdes. (NFR2.5, NFR8.1, NFR7.1)
- [x] **Etapa 9 — `OAuthSecrets` e `OAuthUrls`** (`domain/`; NFR2.1–NFR2.3, Fluxos 2 e 3). Testes antes (10):
  - `test/features/login/domain/oauth_secrets_test.dart` (5): `challengeFor` com o vetor do Apêndice B da RFC 7636 (`dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk` → `E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM`); `newVerifier` com 43 caracteres base64url sem `=`; `newState` com 32 bytes do `Random` injetado; dois `newState` seguidos diferem; `nonceHash` é o SHA-256 hex do `nonce`;
  - `test/features/login/domain/oauth_urls_test.dart` (5): URL do Strava com os cinco parâmetros da web e nada mais; URL do Garmin com `client_id`, `response_type`, `state`, `redirect_uri`, `code_challenge` e `code_challenge_method=S256`; `redirect_uri` sai do `WEB_ORIGIN` de cada sabor; nenhum `client_secret` em nenhuma das duas; `scope=read,activity:read_all` exato.
- [x] **Etapa 10 — `LoginApi` e `ApiAuthRepository` completos** (`data/`; contrato 1, "Endpoints existentes"). `LoginApi`: `strava(StravaExchangeDto)` → `POST /api/v1/auth/strava`; `garmin(GarminExchangeDto)` → `POST /api/v1/auth/garmin`; `apple(AppleExchangeDto)` → `POST /api/v1/auth/apple`; os três com `authenticated: false` (Etapa 5), 30 s, `cancel:` do chamador e sem repetição; `googleAuthorizationUrl` igual. `ApiAuthRepository` converte `AuthResponseDto` em `SessionTokens`. Testes antes (11):
  - `test/features/login/data/login_api_test.dart` (6): corpo do Strava `{code}`; corpo do Garmin `{code, codeVerifier, redirectUri}`; corpo da Apple sem `givenName`/`familyName` quando ausentes; 200 com `athlete` e campos a mais é lido; sem `Authorization` com sessão aberta; corpo ilegível → `invalid(invalid_response)`;
  - `test/features/login/data/auth_repository_impl_test.dart` (5): `exchangeStrava` devolve `SessionTokens`; 401 `INVALID_APPLE_TOKEN` passa o `code` adiante; 503 `APPLE_UNAVAILABLE` → `server(503)` com 1 chamada; `Err` do `ApiClient` passa sem mudar; `googleAuthorizationUrl` igual ao da U1.

  Rastreia AC2.1.2, AC2.1.3, FR2.3, FR2.4, NFR4.2.
- [x] **Etapa 11 — `SignInWithStrava` e `SignInWithGarmin` completos** (`domain/usecases/`; Fluxos 2, 3 e 5; performance-design "Fim garantido"). Gera os segredos no aparelho, registra o fluxo, abre o navegador, espera o `ProviderReturn` e troca o código; `ReturnCancelled` → `cancelled`; `ReturnExpired` → `failed(atProvider, expired)`; `ReturnFailed` → `failed(atProvider, providerError | rejected)`; troca com `Err` → `failed(exchanging, <variante>, status)`; [ Cancelar ] durante a troca (`CancelToken` do chamador) → `cancelled`; o Garmin manda o `verifier` do fluxo e o `redirectUri` de `OAuthUrls`; `continueOrphan(OrphanReturn)` faz a troca de um retorno do arranque a frio. Testes antes (13), com um `AuthRepository` dublê que falha se for chamado antes do retorno (NFR9.2):
  - `test/features/login/domain/sign_in_with_strava_test.dart` (7): fluxo registrado com `state` e URL aberta sem chamada ao servidor; `ReturnCode` → 1 troca e `signedIn`; cancelado → `cancelled` sem troca; expirado → `failed(atProvider, expired)`; erro do provedor → `failed(atProvider, providerError)`; 503 → `failed(exchanging, server, 503)` com 1 chamada (sem repetição); cancelar durante a troca → `cancelled`;
  - `test/features/login/domain/sign_in_with_garmin_test.dart` (6): `verifier` e `challenge` coerentes, só o `verifier` no fluxo gravado; troca com `codeVerifier` e `redirectUri`; retorno órfão usa o `verifier` do fluxo restaurado; sem rede → `failed(exchanging, noConnection)` com 1 chamada; cancelado → `cancelled`; o fluxo gravado sumiu depois de cada fim.

  Rastreia AC2.1.2, AC2.1.4, FR2.3, FR2.5, NFR2.1, NFR2.2, NFR4.1–NFR4.4, NFR9.2.
- [x] **Etapa 12 — Apple: `SignInWithAppleGateway`, `SignInWithApple` e o código recente** (Fluxo 4; contrato 1; security-design "Apple").
  - `data/sign_in_with_apple_gateway.dart`: `getAppleIDCredential(scopes: [email, fullName], nonce: nonceHash)` pela função do plugin recebida por construtor; `AuthorizationErrorCode.canceled` → `AppleAuthorizationCancelled`; outros erros → exceção sem texto do plugin;
  - `domain/usecases/sign_in_with_apple.dart`: `nonce` numa variável local, hash para a Apple e cru para o `/auth/apple`; cancelado → `cancelled`; 401, 503, 30 s ou sem rede → `failed(exchanging, …)`, uma chamada só; com 200, guarda o `authorizationCode` no `RecentAppleAuthorizationCode`;
  - `domain/recent_apple_code.dart`: `remember(code)`, `take()` (uma vez, até 5 min, relógio injetado) e `clear()`; o provider limpa em `SessionEnded`.

  Testes antes (12):
  - `test/features/login/data/sign_in_with_apple_gateway_test.dart` (5): credencial mapeada com os quatro campos; o plugin recebe o hash e nunca o `nonce` cru; cancelado → `AppleAuthorizationCancelled`; outro erro não leva a mensagem do plugin; escopos `email` e `fullName`;
  - `test/features/login/domain/sign_in_with_apple_test.dart` (7): servidor recebe o `nonce` cru cujo hash foi à Apple; cancelado → `cancelled` sem chamada; 401 `INVALID_APPLE_TOKEN` → `failed` com 1 chamada; 503 → `failed` com 1 chamada; 30 s (`fake_async`) → `failed(exchanging, timeout)`; com 200, `take()` devolve o `authorizationCode` uma vez e depois `null`; `take()` 5 min e 1 s depois devolve `null`.

  Rastreia AC2.1.3, FR2.4, NFR2.3, NFR2.9, NFR4.2.
- [x] **Etapa 13 — `LoginController` completo** (`presentation/`; Fluxos 1 e 5; performance-design "Estado do login"). `start(p)` só age em `ready` e muda para `atProvider(p)` antes de qualquer `await`; `ReturnCode` aceito → `exchanging(p)`; `signedIn` → `Session.save`; `sessionSaved` (Google) → `ready`; `cancelled` → `ready` sem relato; `failed` → `failed(p)` e um `reportFailure('login_failed', …)`; `retry()` → `ready`; `cancel()` na L4 chama `ProviderReturns.cancel()` ou cancela o `CancelToken` da troca; escuta `orphanReturns` e segue para a troca (arranque a frio); Apple só é aceita com `defaultTargetPlatform == iOS`. Testes antes (9), somados aos 5 migrados na Etapa 2 em `test/features/login/presentation/login_controller_test.dart` (o teste "a failure returns to ready with the error banner" passa a esperar `failed(google)`, porque a L6 substitui a faixa de erro do L1 no Fluxo 5): segundo `start` no mesmo provedor e em outro → 1 `register`; `atProvider` já no estado logo depois do `start`, sem `await`; `ReturnCode` → `exchanging`; `signedIn` grava a sessão; falha → `failed` e um relato com provedor, etapa e classe; cancelamento → `ready` e nenhum relato; [ Cancelar ] durante a troca → `ready` sem L6; retorno órfão no arranque → `exchanging` e sessão gravada; 5 min sem retorno (`fake_async`) → `failed`. Rastreia AC2.1.1, AC2.1.4, AC2.1.7, FR2.5, FR2.9, NFR4.1, NFR8.1, NFR9.1.
- [x] **Etapa 14 — `Reauthenticator`** (contrato 7; Fluxo 7; security-design "Reautenticação com a mesma conta"; performance-design "Reautenticação").
  - `lib/core/auth/reauthenticator.dart`: `abstract interface class Reauthenticator { Future<bool> reauthenticate(); String? takeRecentAppleAuthorizationCode(); }` e `reauthenticatorProvider` (`@Riverpod(keepAlive: true)`, sobrescrito em `startApp`), para a U13 usar sem importar a feature de login;
  - `presentation/reauthenticator_impl.dart` (`LoginReauthenticator`): guarda o `Future<bool>` em curso (chamadas simultâneas recebem o mesmo); abre a folha (`ReauthState.open`); cada login sai com `expectedSub = sub` da sessão atual; Strava, Garmin e Apple: `sub` do JWT novo igual → `Session.save` (sem `ended`, a guarda não navega) e `true`; diferente → tokens descartados sem gravar, `differentAccount` e a folha continua aberta até [ Cancelar ]; Google pelo `ReturnDifferentAccount`; [ Cancelar ] → `false`; `SessionEnded` com a folha aberta → `false` e a folha fecha; sem sessão → `false` sem abrir nada; `takeRecentAppleAuthorizationCode()` repassa ao `RecentAppleAuthorizationCode`;
  - `lib/app/startup.dart`: `reauthenticatorProvider.overrideWith(...)` com o `LoginReauthenticator`.

  Testes antes (8), em `test/features/login/presentation/reauthenticator_test.dart`: `sub` igual → `true` e tokens trocados no armazenamento seguro; `sub` diferente → `false` no fim, armazenamento igual e `differentAccount` no estado; [ Cancelar ] → `false`; falha mostra o erro dentro da folha e [ Cancelar ] devolve `false`; três chamadas simultâneas → uma folha e o mesmo resultado; `signOut` com a folha aberta → `false` e `closed`; Google com `sub` diferente → `false` sem gravar; depois de uma reautenticação com Apple, `takeRecentAppleAuthorizationCode()` devolve o código uma vez. Rastreia AC2.1.8, FR2.10, NFR2.7, NFR4.6.
- [x] **Etapa 15 — `SignOut` e `SignOutAction`** (Fluxo 6; NFR2.10). `domain/usecases/sign_out.dart` chama só `Session.signOut()`; `presentation/sign_out_action.dart` mostra o `ConfirmDialog` ("Sair da sua conta?", [ Sair ], [ Cancelar ]) e só com `true` chama o usecase. Testes antes (5), em `test/features/login/presentation/sign_out_action_test.dart`: confirmar chama `signOut` uma vez; cancelar não chama nada; depois de sair, tokens e fluxo pendente apagados; o `CancelToken` da sessão de antes ficou cancelado; uma reautenticação aberta termina com `false`. Rastreia AC2.1.5, FR2.7, NFR2.10.

### Configuração Android

- [x] **Etapa 16 — App Links por sabor** (infrastructure-specification "Links por sabor, Android"; security-design "Links https por sabor"). Dois arquivos novos, mesclados pelo Gradle com o manifesto `main` (que não muda): `android/app/src/prod/AndroidManifest.xml` e `android/app/src/staging/AndroidManifest.xml`, cada um com um `intent-filter` na `MainActivity` (`tools:node="merge"`), `android:autoVerify="true"`, `VIEW`, `DEFAULT` e `BROWSABLE`, `scheme="https"`, o host do sabor (`runmind.com.br` / `staging.runmind.com.br`) e `android:path` exato para `/auth/strava/callback` e `/auth/garmin/callback`. Conferir com `flutter build apk --debug --flavor staging` e `--flavor prod` só até o manifesto mesclado (`build/app/intermediates/merged_manifests/…`), anotando os dois filtros; sem instalar, sem assinar para loja. A verificação `adb shell pm get-app-links` fica para a rodada em aparelho, com os arquivos da U5 no ar (R-01). Commit `build(u2-16): per-flavor https App Links for the Strava and Garmin callbacks (NFR2.4, FR8.5)`. (NFR2.4, FR8.5)

### Telas, com teste de widget depois

- [x] **Etapa 17 — Textos em ARB.** Chaves novas em `lib/core/l10n/arb/app_pt.arb` e `app_en.arb`, com descrição; o nome do provedor entra como parâmetro e não é traduzido (NFR6.1): `loginWith` ("Entrar com {provider}"), `loginConnecting` ("Conectando com {provider}…"), `loginFailed` ("Não foi possível entrar com {provider}"), `loginRetry` ("Tentar de novo"), `reauthTitle` ("Confirme que é você"), `reauthSameAccount` ("Entre com a mesma conta"), `signOutMenu` ("Sair"), `signOutTitle` ("Sair da sua conta?"), `signOutAction` ("Sair"). `loginWithGoogle`, `loginConnectingGoogle` e `loginErrorGoogle` da U1 saem quando a tela passa a usar as chaves com parâmetro (Etapa 18). As duas línguas com as mesmas chaves. `make codegen`. (NFR6.1)
- [x] **Etapa 18 — L1, L4 e L6** (`presentation/`), com o layout de L1, L4 e L6 do design "Runmind Android: fluxo de telas" (`project.md`):
  - `LoginScreen`: tema claro; botões na ordem de `loginProviders(platform)`; com `atProvider`/`exchanging`, o botão tocado com o próprio carregamento e os outros com `onPressed: null`; `ProcessingView` (L4) com "Conectando com <provedor>…" e [ Cancelar ]; `LoginErrorView` (L6) com "Não foi possível entrar com <provedor>" e [ Tentar de novo ]; a faixa de sessão encerrada da U1 continua; nenhum campo de e-mail, senha ou cadastro (FR2.1); nenhum bloqueio de lançamento (FR2.9);
  - `ProviderButton`: logo e "Entrar com <provedor>", alvo de 48 dp, texto que quebra em duas linhas com fonte em 200%; o da Apple usa o `SignInWithAppleButton` do pacote, em preto, só no iOS;
  - `Key`, no padrão com ponto que a U1 e os testes das outras unidades já usam (`login.google`, `login.connecting`, `login.cancel`): `login.strava`, `login.garmin`, `login.apple`, `login.error`, `login.retry`.

  Rastreia AC2.1.1, AC2.1.4, AC2.1.7, NFR2.9, NFR9.1, NFR10.1.
- [x] **Etapa 19 — Folha de reautenticação e Sair** (`presentation/`; Fluxos 6 e 7):
  - `ReauthSheet`: folha sobre a tela atual com "Confirme que é você", os botões de `loginProviders`, L4 e L6 dentro dela, "Entre com a mesma conta" com `differentAccount` e [ Cancelar ]; `Key`: `reauth.sheet`, `reauth.cancel`;
  - `ReauthSheetHost` em `lib/app/app.dart`, no `builder` do `MaterialApp.router`: mostra a `ReauthSheet` numa camada sobre o `child` quando o `ReauthState` é `open`, sem passar pela guarda de rotas;
  - `lib/app/app_shell.dart`: item "Sair" no fim do menu C9 (`menu.signOut`), que chama a `SignOutAction`; Conta (U13) usa a mesma ação.

  Rastreia AC2.1.5, AC2.1.8, FR2.7, FR2.10.
- [x] **Etapa 20 — Testes de widget (17)**, commit `test(u2-20): widget tests for L1, L4, L6, reauth sheet and sign-out (IDs)`:
  - `test/features/login/presentation/login_screen_test.dart` (9 novos, somados aos 3 migrados; o "L1 offers only Google" passa a conferir os botões por plataforma): iOS com Google, Strava, Garmin e Apple nessa ordem; Android com três, sem Apple; L4 com "Conectando com Strava…" e [ Cancelar ], que volta ao L1 sem mensagem; L6 com a mensagem e [ Tentar de novo ], que volta com todos os botões ativos; dois toques seguidos → um login; EN sem texto em português no L1, na L4 e na L6; fonte em 200% sem overflow e com o texto do botão inteiro; `Semantics` "Entrar com <provedor>" e `meetsGuideline(androidTapTargetGuideline)`; botão da Apple em preto;
  - `test/features/login/presentation/reauth_sheet_test.dart` (5): título, botões e [ Cancelar ]; L6 dentro da folha; "Entre com a mesma conta"; folha some com sucesso; [ Cancelar ] fecha e o chamador recebe `false`;
  - `test/features/login/presentation/sign_out_test.dart` (3), com o `AppHarness`: "Sair" no menu abre a confirmação; [ Cancelar ] não muda nada; [ Sair ] leva ao L1 sem faixa de erro.

  Rastreia AC2.1.1, AC2.1.4, AC2.1.5, AC2.1.7, AC2.1.8, NFR2.9, NFR6.1, NFR9.1, NFR10.1.
- [x] **Etapa 21 — Testes de integração completos** com o `AppHarness`, os links e servidores simulados (3, somados ao da Etapa 4), em `test/integration/u2_login_test.dart`: Garmin com o app fechado: fluxo gravado no armazenamento seguro, link `https` do Garmin como link inicial, `POST /api/v1/auth/garmin` com o `verifier` gravado e chat (NFR4.3); Apple no iOS com o `FakeAppleIdentityGateway`: `POST /api/v1/auth/apple` com `nonce` cru e chat; um 503 em `/auth/strava` mostra a L6, sem segunda chamada, e [ Tentar de novo ] abre um fluxo com `state` novo (NFR4.2). Os testes de integração da U1 (`u1_login_chat_test.dart`, `u1_session_refresh_test.dart`) continuam verdes.

### Verificação e registro

- [x] **Etapa 22 — Verificação local.** No `runmind-app-flutter`: `make codegen`; `flutter analyze` sem erro (`very_good_analysis` estrito e `riverpod_lint`); o comando da U2 de `unit-test-instructions.md` verde; o comando de verificação da intent (`cd ../runmind-app-flutter && flutter analyze && flutter test --coverage && ./scripts/check_coverage.sh 60`) verde; `make secrets` verde. Sem build de loja, sem `pod install`, sem tag, sem envio às lojas. (NFR5.1, NFR5.2, NFR2.6)
- [x] **Etapa 23 — Registro.** `code-summary.md` (o que foi construído, a versão do `sign_in_with_apple` e os limites conferidos na Etapa 3, o achado do `ApiClient` da Etapa 5, os testes da U1 que mudaram de pasta ou de asserção, e os itens da U2 para a rodada em aparelho da U14: o roteiro de NFR4.7 nos quatro sistemas, `adb shell pm get-app-links` com `verified`, o tempo do retorno aceito à primeira tela (NFR9.3), os quatro provedores em staging, a reautenticação e a lembrança de que o próximo build iOS vai atualizar `ios/Podfile.lock`/SPM com o plugin novo), `traceability.json` e `source-manifest.json` com todos os caminhos criados, movidos, alterados e apagados no `runmind-app-flutter`.

## Rastreio história → etapas

| História / critério | Etapas |
|---|---|
| US2.1 — AC2.1.1 (botões por plataforma, sem e-mail/senha) | 13, 17, 18, 20 |
| US2.1 — AC2.1.2 (Strava e Garmin pelo navegador e link `https`; Google mantido) | 2, 4, 7, 9, 10, 11, 16, 21 |
| US2.1 — AC2.1.3 (Apple no iOS, `/auth/apple`) | 3, 5, 10, 12, 18, 21 |
| US2.1 — AC2.1.4 (cancelamento, falha e 5 min → L6) | 7, 11, 13, 18, 20, 21 |
| US2.1 — AC2.1.5 (Sair) | 15, 19, 20 |
| US2.1 — AC2.1.7 (sem bloqueio, um carregamento por botão) | 13, 18, 20 |
| US2.1 — AC2.1.8 (reautenticação, contrato 7, código Apple para a U13) | 5, 12, 14, 19, 20 |
| NFR9.1–NFR9.3, NFR4.1–NFR4.7 (toque, nada de rede antes, fim garantido, sem repetição, arranque a frio, duplicado, reautenticação) | 4, 5, 7, 11, 12, 13, 14, 21, 23 |
| NFR2.1–NFR2.10, NFR8.1, NFR7.1 (`state`, PKCE, `nonce`, links, nada sensível, ids públicos, mesma conta, navegador do sistema, Apple só iOS, Sair, relatório) | 5, 6, 7, 8, 9, 11, 12, 14, 15, 16, 18 |
| NFR1.1, NFR5.1–NFR5.3, NFR6.1, NFR10.1 | 1, 3, 17, 18, 20, 22 |
| `project.md` (camadas em `login/`) | 2 |

## Assumptions

- **`RecentAppleAuthorizationCode`** (Etapa 12, exposto na Etapa 14 por `Reauthenticator.takeRecentAppleAuthorizationCode()`): o `authorizationCode` do último login Apple bem-sucedido, com o horário em que chegou, só em memória. O desenho da U2 não o pede; quem pede é o Change Request da U3 no `runmid-api` (`DeleteAccountRequest.appleAuthorizationCode`, que revoga o grant da Apple antes de apagar a conta) e o pedido do orquestrador para a U13. A obra precisa dele porque o código só existe no aparelho logo depois da folha da Apple, e o `/auth/apple` não o consome (`sign_in.go` só confere que veio). Vale 5 min (o limite da Apple para o código) e sai uma vez; some em `SessionEnded`. Não vai ao disco, ao Sentry nem ao log.

## Pontos para o usuário decidir

1. **Navegador do Strava e do Garmin, e o roteiro de NFR4.7.** O desenho deixa a escolha entre `flutter_web_auth_2` com retorno `https` e o navegador externo para o roteiro em aparelho, que não cabe nesta etapa. O plano usa o navegador externo (`url_launcher`, `LaunchMode.externalApplication`) com o retorno pelo `app_links` em todas as versões, porque funciona no iOS 15 e no Android 9. O custo: o app não sabe quando o corredor fecha o navegador, então ele fica na L4 com [ Cancelar ] até voltar ou até os 5 min. O Google continua no `flutter_web_auth_2`, como hoje. O roteiro de NFR4.7 (iOS 15, iOS atual, Android 9, Android atual, só Strava, com a U5 no ar) fica para a rodada em aparelho e é a verificação humana da fatia mínima.
2. **Valores por sabor.** O plano só escreve os `env/*.example.json`: no `prod.example.json`, `STRAVA_CLIENT_ID` = `165299` (Q1, público) e `WEB_ORIGIN` = `https://runmind.com.br`; no `staging.example.json`, `WEB_ORIGIN` = `https://staging.runmind.com.br`; os outros IDs com valor de exemplo. Os `env/staging.json` e `env/prod.json` de verdade ficam só na sua máquina, fora do git, e não são tocados. Faltam três respostas suas: o client ID do app Strava de staging (existe um, ou o staging usa o 165299?), os client IDs do Garmin dos dois sabores e se o host `staging.runmind.com.br` existe (decisão aberta da U5). Sem host de staging, o login Strava e Garmin no sabor staging não volta ao app.
3. **Garmin sem confirmação do `redirect_uri`.** O registro de `https://runmind.com.br/auth/garmin/callback` no portal do Garmin ainda está em aberto (contrato 4), e o desenho diz que o detalhe do Garmin só começa depois dessa confirmação. O plano constrói e testa o Garmin com dublês (Etapas 9, 10, 11 e 21) e deixa o botão sempre visível. Se o portal recusar, o login Garmin dá L6. A alternativa é esconder o botão do Garmin até a confirmação.
4. **Duas tags novas no filtro do Sentry.** O plano acrescenta `failure.provider` e `failure.stage` à lista de tags permitidas do `ErrorReporter` (Etapa 8), para o evento `login_failed` levar o provedor e a etapa, como pedem o security-design e o monitoring-design. Os valores são fixos (quatro provedores, duas etapas), mas é uma mudança num controle de segurança da U1.
5. **Mudança no `ApiClient` da U1 (Etapa 5).** Na conferência do código: numa reautenticação, com sessão aberta, um 401 do `/auth/apple` passaria pela renovação e pela repetição, e um segundo 401 encerraria a sessão. O desenho supunha que as rotas de login nunca têm sessão. O plano acrescenta `authenticated: false` às chamadas de login: sem `Authorization`, sem renovação, sem repetição, e o 401 vira `invalid` com o código do servidor.
6. **iOS, fora deste plano.** Nenhum arquivo de `ios/` é tocado: os entitlements já têm Sign in with Apple e Associated Domains, e o Sign in with Apple não pede chave no `Info.plist`. Três pontos dependem de você:
   - a capacidade Sign in with Apple ligada nos App IDs `com.br.runmind.app` e `com.br.runmind.app.staging`, no portal da Apple, e os perfis de provisionamento gerados de novo (infrastructure-specification);
   - o próximo build iOS vai regenerar `ios/Podfile.lock` (ou o pacote SPM) com o `sign_in_with_apple`, em cima das suas mudanças não commitadas;
   - o entitlement de HealthKit ainda declarado nos dois `.entitlements` fica para a U14, como diz o security-requirements.
7. **Ordem dos commits com a U10 e a U12.** O código das duas está na árvore, mas ainda não foi commitado, e a U2 altera arquivos que elas também alteraram: `pubspec.yaml`/`pubspec.lock`, `api_client.dart`, `error_reporter.dart`, `startup.dart`, `route_screens.dart`, os ARB e `test/helpers/app_harness.dart`. Um commit da U2 nesses arquivos levaria junto as mudanças delas. O plano supõe que a U10 e a U12 sejam commitadas antes do primeiro commit da U2. Se não forem, as etapas da U2 ficam sem commit até lá.
8. **Chaves de teste.** O frontend-components lista as chaves com sublinhado (`login_google`, `reauth_sheet`…). O código da U1 e os testes da U1, U10 e U12 já usam `login.google`, `login.connecting` e `login.cancel`, com ponto. O plano segue o padrão com ponto, para não quebrar esses testes.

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
