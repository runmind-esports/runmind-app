# Resumo do código — U2 u2-login

Repositório: `runmind-app-flutter` (`/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`), em `main`. **Nada foi commitado** (pedido do orquestrador): as mudanças da U2 estão na árvore, por cima das mudanças ainda sem commit da U10 e da U12, que ficaram intactas. Nenhum arquivo de `ios/`, dos `env/*.json` reais ou do backend foi tocado. Sem `pod install`, sem build iOS, sem tag e sem envio às lojas.

## O que foi construído

- **Reorganização de `lib/features/login/`** em `data/` / `domain/` / `presentation/` (`project.md`), com `login_providers.dart` como composição. Os três arquivos planos (`login_api.dart`, `login_controller.dart`, `login_screen.dart`) saíram; os testes da U1 foram movidos para `test/features/login/presentation/`.
- **Login com Strava** (navegador do sistema + `state` + retorno `https://<WEB_ORIGIN>/auth/strava/callback`), primeiro como fatia mínima de ponta a ponta (Etapa 4) e depois completo.
- **Login com Garmin** com PKCE S256 (verifier só no armazenamento seguro e na troca; challenge só na URL do Garmin), inclusive com o app fechado (retorno órfão no arranque a frio).
- **Sign in with Apple** só no iOS: gateway sobre o `sign_in_with_apple`, `nonce` cru para `/auth/apple` e hash SHA-256 para a Apple, e o `RecentAppleAuthorizationCode` (5 min, uma retirada, limpo em `SessionEnded`).
- **`ProviderReturns`** completo: retorno `https` validado na ordem do security-design (host exato, caminho exato, fluxo do provedor, 5 min, `error=`, `state` em tempo constante, `code`), `ReturnCode`, `ReturnDifferentAccount`, `orphanReturns` com entrega do retorno que chegou antes de alguém escutar, `openExternal` com o `BrowserLauncher`, e Google com `expectedSub`.
- **`ApiClient` com `authenticated: false`** para as trocas de login (achado da Etapa 5, abaixo).
- **`BuildConfig`** com `STRAVA_CLIENT_ID`, `GARMIN_CLIENT_ID` (sem espaço) e `WEB_ORIGIN` (só `https://`), obrigatórios.
- **`ErrorReporter`**: URL de callback Strava/Garmin, pares `code=`/`state=`/`nonce=`/`identityToken=`/… e e-mails viram `[removido]`; tags novas só `failure.provider` e `failure.stage`. Evento `login_failed` com provedor, etapa, classe e status (5xx).
- **Telas** L1 (botões por plataforma: Google, Strava, Garmin e Apple por último só no iOS), L4 (`ProcessingView`, "Conectando com <provedor>…" + Cancelar) e L6 (`LoginErrorView`, "Não foi possível entrar com <provedor>" + Tentar de novo).
- **Reautenticação (contrato 7)**: `lib/core/auth/reauthenticator.dart` (interface + `reauthenticatorProvider`, sobrescrito em `startApp`), `ReauthController`/`LoginReauthenticator`, `ReauthSheet` e `ReauthSheetHost` no `builder` do `MaterialApp.router`.
- **Sair**: `SignOut` (usecase) e `SignOutAction` com `ConfirmDialog`, item "Sair" (`menu.signOut`) no fim do menu C9.
- **Android**: `android/app/src/prod/AndroidManifest.xml` e `android/app/src/staging/AndroidManifest.xml` com App Links `https` verificados (`autoVerify="true"`) para `/auth/strava/callback` e `/auth/garmin/callback` no host do sabor. O manifesto `main` não mudou.

## Arquivos

Lista completa em `source-manifest.json` (76 arquivos: criados, alterados e os 5 removidos/movidos). Principais:

- Novos em `lib/`: `core/auth/reauthenticator.dart`; `features/login/login_providers.dart`; `data/{auth_dtos,auth_repository_impl,login_api,sign_in_with_apple_gateway}.dart`; `domain/{apple_identity,auth_repository,login_provider,oauth_secrets,oauth_urls,recent_apple_code,sign_in_outcome}.dart`; `domain/usecases/{sign_in_with_google,sign_in_with_strava,sign_in_with_garmin,sign_in_with_apple,sign_out}.dart`; `presentation/{login_state,login_controller,login_screen,reauth_state,reauthenticator_impl,reauth_sheet,sign_out_action}.dart`; `presentation/widgets/{provider_button,processing_view,login_error_view}.dart`.
- Alterados em `lib/`: `app/{app,app_shell,route_screens,startup}.dart`; `core/config/build_config.dart`; `core/network/api_client.dart`; `core/observability/error_reporter.dart`; `core/provider_returns/{link_sources,pending_provider_flow,provider_returns}.dart`; `core/l10n/arb/app_{pt,en}.arb`.
- Outros: `pubspec.yaml`/`pubspec.lock`, `env/{prod,staging}.example.json`, os dois manifestos Android por sabor, `test/helpers/{app_harness,fake_links}.dart`.

## Decisões e números conferidos

- **`sign_in_with_apple` 8.2.0**, fixado sem `^` (última estável no pub.dev em 28/dez/2026, publicada em 27/ago/2026). Conferido no cache do pub: iOS mínimo 13.0 no `Package.swift` (12.0 no podspec), ≤ 15.0; Android `minSdk = 24`, ≤ 28; `environment` do pacote `sdk: ^3.12.0`, `flutter: ">=3.44.0"`, atendido pelo Flutter 3.50.0 instalado, sem mudar o nosso `environment` (`^3.10.4` / `>=3.44.0`). O `flutter pub get` acrescentou só o pacote e duas dependências transitivas (`sign_in_with_apple_platform_interface` 2.0.0, `sign_in_with_apple_web` 3.0.0).
- **Achado do `ApiClient` (Etapa 5)**: com uma sessão aberta (reautenticação), um 401 de `/auth/apple` (`INVALID_APPLE_TOKEN`) passaria pela renovação e pela repetição, e um segundo 401 encerraria a sessão. Agora `get`/`post` têm `authenticated` (padrão `true`); com `false` não há `Authorization`, e um 401 vira `ApiError.invalid(code: <code do corpo> ?? 'http_401')` sem renovar, repetir nem tocar a `Session`. O resto (30 s, `cancel:` do chamador, 426, 5xx) é igual. As três trocas de login usam `authenticated: false`; o `GET /auth/google` da U1 ficou como estava.
- Pontos que o usuário aprovou com a resposta padrão: navegador externo (`url_launcher`, `LaunchMode.externalApplication`) com retorno pelo `app_links`; só os `env/*.example.json` (prod: `STRAVA_CLIENT_ID` `165299`, `WEB_ORIGIN` `https://runmind.com.br`; staging: `WEB_ORIGIN` `https://staging.runmind.com.br`; os outros IDs com valor de exemplo); botão do Garmin sempre visível; tags `failure.provider`/`failure.stage`; `authenticated: false` nas chamadas de login; nada em `ios/`.
- Chaves de teste no padrão com ponto (`login.strava`, `login.garmin`, `login.apple`, `login.error`, `login.retry`, `reauth.sheet`, `reauth.cancel`, `menu.signOut`).
- Um retorno órfão de uma **reautenticação** (fluxo com `expectedSub`) é descartado no arranque a frio, em vez de fazer login (NFR2.7).
- Numa reautenticação com outra conta, o `RecentAppleAuthorizationCode` é limpo, para o código da outra conta não ir para a exclusão da conta atual.

## Testes e resultados

Testing Contract `custom`: lógica com o teste antes (RED, depois GREEN); telas com widget/integração depois.

### Saídas RED (antes da implementação de cada etapa)

| Etapa | Arquivos de teste | Saída RED |
|---|---|---|
| 4 (fatia Strava) | `provider_returns_https_test.dart` (1), `sign_in_with_strava_test.dart` (1), `login_controller_test.dart` (1) | falha de compilação: `Type 'BrowserLauncher' not found`; `No named parameter with the name 'browser'`/`'state'`; `'ReturnCode' isn't a type`; `oauth_secrets.dart`, `oauth_urls.dart`, `sign_in_with_strava.dart`: `No such file or directory` |
| 5 | `api_client_unauthenticated_test.dart` (4) | `No named parameter with the name 'authenticated'` (4 vezes) |
| 6 | `build_config_test.dart` (+4) | `+7 -2: Some tests failed` — falharam "refuses a WEB_ORIGIN that is not https://" e "refuses a client id with a space inside" (os outros dois já passavam pela leitura obrigatória da Etapa 4) |
| 7 | `provider_returns_https_test.dart` (+9), `provider_returns_flow_test.dart` (6) | `Member not found: 'stateMismatch'`/`'wrongHost'`/`'providerError'`/`'differentAccount'`; `'ReturnDifferentAccount' isn't a type`; `No named parameter with the name 'pkceVerifier'`/`'expectedSub'`; `The getter 'orphanReturns' isn't defined`; `The getter 'reason' isn't defined for the type 'ReturnFailed'` |
| 8 | `error_reporter_login_test.dart` (5) | `+1 -4`: mensagem `Expected 'return refused: [removido]' Actual '…/auth/strava/callback?code=STRAVA-CODE-TESTE&state=…'`; tags `missing map key 'failure.provider'` (2 testes); `Expected: not contains 'STRAVA-CODE-TESTE'`. O do breadcrumb de `/auth/apple` já passava, como o plano previa |
| 9 | `oauth_secrets_test.dart` (5), `oauth_urls_test.dart` (5) | `The method 'challengeFor'`/`'newVerifier'`/`'newNonce'`/`'nonceHash' isn't defined for the type 'OAuthSecrets'`; `garminAuthorizeUrl`/`garminRedirectUri` ausentes |
| 10 | `login_api_test.dart` (6), `auth_repository_impl_test.dart` (5) | `apple_identity.dart: No such file or directory`; `Member not found: 'garminPath'`/`'applePath'`; `The method 'exchangeApple'`/`'exchangeGarmin'`/`'apple' isn't defined`; `Couldn't find constructor 'AppleExchangeDto'` |
| 11 | `sign_in_with_strava_test.dart` (+7), `sign_in_with_garmin_test.dart` (6) | Strava `+7 -1`: "cancelling during the exchange ends as cancelled" — `Expected SignInCancelled, Actual SignInFailed(exchanging, noConnection)` (os outros 6 já passavam pela fatia mínima); Garmin: `sign_in_with_garmin.dart: No such file or directory` |
| 12 | `sign_in_with_apple_gateway_test.dart` (5), `sign_in_with_apple_test.dart` (7) | `sign_in_with_apple_gateway.dart`, `recent_apple_code.dart`, `sign_in_with_apple.dart`: `No such file or directory`; `'SignInWithAppleGateway'`/`'RecentAppleAuthorizationCode'`/`'SignInWithApple' isn't a type` |
| 13 | `login_controller_test.dart` (+9) | `+8 -6`: falharam "a second start…", "atProvider is the state right after start…", "an accepted return moves to exchanging" (`Expected exchanging(garmin), Actual atProvider(garmin)`), "signedIn saves the session", "a failure shows L6 and reports…", "an orphan return of a cold start…"; passavam já "a cancel…", "Cancelar during the exchange…" e "five minutes…" |
| 14 | `reauthenticator_test.dart` (8) | `core/auth/reauthenticator.dart: No such file or directory`; `Undefined name 'reauthenticatorProvider'`/`'loginReauthenticatorProvider'`/`'reauthControllerProvider'` |
| 15 | `sign_out_action_test.dart` (5) | `sign_out.dart: No such file or directory`; `Method not found: 'SignOutAction'`/`'SignOut'` |

Caracterização da Etapa 2 (`sign_in_with_google_test.dart`, 5): escrita contra o comportamento que já existia e verde desde o primeiro passo (não há RED numa reorganização).

### Depois das telas (widget e integração)

- `login_screen_test.dart`: 9 novos + 3 da U1 (12); `reauth_sheet_test.dart`: 5; `sign_out_test.dart`: 3 — verdes.
- `test/integration/u2_login_test.dart`: 4 (fatia Strava, Garmin com o app fechado, Apple no iOS, 503 no Strava com L6 e `state` novo no Tentar de novo) — verdes.

### Totais

- Testes novos da U2: **125** (99 de unidade da lógica, 5 de caracterização, 17 de widget, 4 de integração). O plano estimava 126; a diferença é o teste do esqueleto do controller, que ficou somado aos 9 da Etapa 13 sem um a mais.
- Suíte inteira: **288 → 413 testes, todos verdes** (`flutter test --coverage`).
- Comando da U2 de `unit-test-instructions.md`: **181 testes verdes**.
- `flutter analyze`: **No issues found**.
- `./scripts/check_coverage.sh 60`: **89,32% de linhas** (3020 de 3381; piso 60%) — "OK: coverage floor met". Nos arquivos de `lib/features/login/` e nos de `core/` tocados: 90,5% (914 de 1010). Nenhum limite foi alterado.
- `make secrets`: "OK: no secrets found in tracked files".
- `flutter build apk --debug --flavor staging` e `--flavor prod`: buildaram. Manifestos mesclados (`build/app/intermediates/merged_manifests/{staging,prod}Debug/process*Manifest/AndroidManifest.xml`) com um único `com.br.runmind.app.MainActivity` contendo o filtro `runmind://oauth` original (`autoVerify="false"`) e o novo filtro `https` (`autoVerify="true"`, host `staging.runmind.com.br` / `runmind.com.br`, `android:path` `/auth/strava/callback` e `/auth/garmin/callback`). Nada instalado nem assinado para loja.

## Testes da U1 que mudaram

- Movidos de `test/features/login/` para `test/features/login/presentation/`: `login_controller_test.dart` (4 testes) e `login_screen_test.dart` (3 testes) — 7, não 8 como o plano dizia.
- `login_controller_test.dart`: os 4 testes da U1 chamam `start(LoginProvider.google)` em vez de `signInWithGoogle()` e conferem o `LoginState` selado novo (`atProvider(google)`, `ready()`, `failed(google)`) em vez de `status`/`notice`; "a failure returns to ready with the error banner" passou a esperar `failed(google)`, como o plano previa (a L6 substitui a faixa de erro do L1, inclusive sem rede).
- `login_screen_test.dart`: "L1 offers only Google…" virou "L1 offers the platform providers…" (confere Google, Strava e Garmin, sem Apple no Android).
- `build_config_test.dart`: o mapa válido ganhou as três chaves novas.
- `test/helpers/app_harness.dart`: `testConfig()` com os três valores de teste (`WEB_ORIGIN` = `https://runmind.test`), `FakeBrowserLauncher` e `FakeAppleIdentityGateway` sempre instalados.

## Não executado, com motivo

- **Commits** (inclusive o `refactor(u2-02)` e os pares RED/GREEN do plano): o orquestrador pediu para não commitar; as saídas RED ficam registradas acima. Também vale o item 7 do plano (U10 e U12 ainda sem commit nos mesmos arquivos).
- **Roteiro de NFR4.7** em aparelho (iOS 15, iOS atual, Android 9, Android atual) e `adb shell pm get-app-links` com `verified`: dependem de aparelho e dos arquivos da U5 no ar.
- **NFR9.3** (p95 ≤ 3 s do retorno aceito à primeira tela): medição em aparelho.
- **Build iOS / `pod install`**: proibidos nesta etapa; o próximo build iOS vai atualizar `ios/Podfile.lock`/SPM com o `sign_in_with_apple`, por cima das mudanças não commitadas do usuário em `ios/`.

## Itens da U2 para a rodada em aparelho (U14)

1. Roteiro de NFR4.7 nos quatro sistemas, só Strava, com a U5 no ar.
2. `adb shell pm get-app-links com.br.runmind.app` e `com.br.runmind.app.staging` com os dois hosts `verified`.
3. Tempo do retorno aceito à primeira tela (NFR9.3).
4. Os quatro provedores em staging (inclusive Apple no iOS) e a reautenticação (mesma conta e outra conta).
5. Lembrar: o próximo build iOS regenera `ios/Podfile.lock`/SPM com o plugin novo; ligar Sign in with Apple nos App IDs dos dois sabores e gerar de novo os perfis.
6. Pendências de configuração do usuário: client ID Strava de staging, client IDs Garmin dos dois sabores, existência de `staging.runmind.com.br` e o registro do `redirect_uri` do Garmin.

## Desvios do plano

- **Ordem de algumas peças, sem mudar o resultado**: `SignInOutcome` nasceu na Etapa 2 (o usecase do Google precisava de um resultado; evitou um tipo descartável); o `LoginState` selado e o `LoginController.start` nasceram na Etapa 4 (o teste da fatia pede `atProvider(strava)`), por isso os 4 testes migrados da U1 tiveram as asserções ajustadas ali e não na Etapa 13; as chaves ARB parametrizadas entraram na Etapa 4 (o botão do Strava precisava de texto), e as três chaves antigas do Google saíram na Etapa 18; `ProviderButton`, `ProcessingView` e `LoginErrorView` foram escritos na Etapa 4 e só ganharam os provedores todos na Etapa 18.
- **Botão da Apple**: em vez do `SignInWithAppleButton` do pacote, um `FilledButton` preto próprio com o ícone da Apple e "Entrar com Apple". O plano tinha duas instruções em conflito (o gateway como único arquivo que importa o `sign_in_with_apple`, e o botão vindo do pacote). Além disso, o botão do pacote tem altura fixa e texto em uma linha, o que não atende "texto que quebra em duas linhas com fonte em 200%". O plugin continua importado só em `data/sign_in_with_apple_gateway.dart`.
- **Chave ARB a mais**: `signOutBody` ("Para voltar, é só entrar de novo." / "To come back, just sign in again."), porque o `ConfirmDialog` da U1 exige um corpo. Não é elemento de dados.
- **Arquivos de teste auxiliares** não listados no plano: `test/features/login/data/login_data_harness.dart` e `test/features/login/presentation/login_host.dart`.
- **Helpers compartilhados no controller**: `runSignIn`, `continueOrphanSignIn`, `reportLoginFailure` e `isProviderAvailable` ficam em `presentation/login_controller.dart`, para L1 e a folha usarem o mesmo caminho; `exchangeOutcome` fica em `domain/usecases/sign_in_with_strava.dart` e é usado por Strava, Garmin e Apple.
- **`AppleAuthorizationFailed`**: exceção sem texto, em `domain/apple_identity.dart`, para "outro erro" da folha da Apple.
- **Um retorno `https` com `state` errado ou sem `code` não encerra o fluxo**: o fluxo continua esperando (como os links recusados do Google na U1), para um link forjado não derrubar o login em curso; o fim vem do retorno certo, do Cancelar ou dos 5 min. Um `error=` do provedor encerra o fluxo como falha.
- **`wrongHost`** vale para qualquer host diferente do `WEB_ORIGIN` num caminho de callback (não só o de outro sabor); um caminho que não é exatamente um callback é `notACallback`.
