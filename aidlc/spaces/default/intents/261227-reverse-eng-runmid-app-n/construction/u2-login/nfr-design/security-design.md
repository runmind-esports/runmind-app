# Desenho de segurança — U2 u2-login

Fontes: `construction/u2-login/nfr-requirements/security-requirements.md` (security-requirements), `performance-requirements.md` (performance-requirements), `tech-stack-decisions.md` (tech-stack-decisions) e `reviews/review-01.md` (R-01); `construction/u2-login/functional-design/functional-spec.md` (functional-spec), configuração por sabor e Fluxos 2 a 7; `inception/contract-design/contract-summary.md` (contract-summary), contratos 1, 4, 5 e 7; `construction/u1-esqueleto/nfr-design/security-design.md` (armazenamento, rede e Sentry da U1, que valem sem repetir). Código conferido no `runmind-app-flutter` em 27/dez/2026: `PendingProviderFlow` (só `provider`, `purpose`, `startedAt`, `expiresAt`), `ProviderReturns.handleLink` (só `runmind://oauth/callback`, salva a sessão do Google direto), `ErrorReporter` (`_jwtPattern`, `_longTokenPattern` de 33+ caracteres, `_deepLinkPattern`), `android/app/src/main/AndroidManifest.xml` (filtro `runmind://oauth` com `autoVerify="false"`; manifestos por sabor em `android/app/src/prod` e `staging`), entitlements iOS com `applinks:runmind.com.br` e `applinks:staging.runmind.com.br`.

## O fluxo pendente ampliado (NFR2.1, NFR2.2, NFR2.7)

| Campo novo em `PendingProviderFlow` | Para quê | Onde vive |
|---|---|---|
| `state` (opcional) | Strava e Garmin | `flutter_secure_storage`, na chave do fluxo pendente |
| `pkceVerifier` (opcional) | Garmin | idem |
| `expectedSub` (opcional) | reautenticação: o `sub` da sessão atual | idem |

- **Aleatório:** `Random.secure()`, 32 bytes, `base64Url.encode` sem `=` no fim. Para o `verifier`, isso dá 43 caracteres, dentro da RFC 7636.
- **`code_challenge`:** `base64Url` sem `=` de `sha256.convert(ascii.encode(verifier)).bytes` (pacote `crypto`), com `code_challenge_method=S256`. Teste com o vetor do Apêndice B da RFC 7636.
- **Apagado em todo fim:** o `_end` e o `_release` da U1 já apagam o fluxo gravado. Como `state` e `verifier` estão dentro dele, saem juntos no sucesso, no cancelamento, no erro e nos 5 min. Teste: depois de cada fim, `readPendingFlow()` devolve `null`.

## Casamento do retorno https (NFR2.1, NFR2.4)

`handleLink(uri)` confere, em ordem, e para no primeiro que falhar:

1. `scheme == 'https'`, `host == BuildConfig.webOrigin.host` (igual, sem subdomínio extra) e `path` em `{/auth/strava/callback, /auth/garmin/callback}`; senão, `notACallback` (o link não é nosso e segue para o roteador desligado, como hoje);
2. há fluxo pendente do provedor do caminho, com `purpose == login`;
3. o fluxo não passou de 5 min;
4. se veio `error` (ex.: `access_denied`), fim com `ReturnFailed`;
5. `state` presente e igual ao do fluxo, comparado em tempo constante (comparação byte a byte sem parar no primeiro diferente);
6. `code` presente.

Aceito, o fluxo é tirado de forma síncrona e o `code` vai só para quem abriu o fluxo. O `state` vale para uma tentativa: uma segunda chegada do mesmo link não acha fluxo.

**Testes de casamento:** aceito; sem fluxo; outro provedor; `connect` em vez de `login`; expirado; `state` diferente; `state` faltando; `code` faltando; host de staging no sabor prod; caminho `/auth/strava/callbackx`.

## Links https por sabor (NFR2.4)

- **iOS:** os entitlements de cada sabor já apontam para o host certo; nada muda.
- **Android:** um `intent-filter` por sabor, no manifesto do sabor (`android/app/src/prod/AndroidManifest.xml` e `staging`), com `android:autoVerify="true"`, `scheme="https"`, o host do sabor e `android:path` (exato) para os dois caminhos. No Android, o limite de caminhos vem só desse filtro, porque o `assetlinks.json` não restringe caminhos.
- **Dependência da U5 (R-01):** o `autoVerify` só fica `verified` com o `assetlinks.json` da U5 publicado no host daquele sabor. A verificação de NFR2.4 (`adb shell pm get-app-links`) e o roteiro de NFR4.7 têm essa publicação como pré-condição; enquanto ela não existir, os dois ficam bloqueados.

## Apple (NFR2.3, NFR2.9)

- `nonce` cru só em memória, numa variável local do `AppleAuth.signIn()`; vai para `getAppleIDCredential(nonce: sha256Hex(nonce))` e, cru, para `/auth/apple`. Nunca é gravado.
- **Só iOS:** o `ProviderButton` da Apple e o `AppleAuth` são registrados só com `defaultTargetPlatform == TargetPlatform.iOS`. No Android, o provider do Riverpod do `AppleAuth` não é criado.
- No iOS, o botão está sempre presente (C-R2), em preto, com o estilo do `SignInWithAppleButton` do pacote.

## Reautenticação com a mesma conta (NFR2.7)

- O `Reauthenticator` abre cada login com `expectedSub = Session.current.profile.sub`.
- **Strava, Garmin e Apple:** depois da troca, o `sub` do JWT novo é comparado com `expectedSub`. Diferente: os tokens são descartados sem gravar, a folha mostra "Entre com a mesma conta" e `reauthenticate()` devolve `false`.
- **Google:** hoje o `handleLink` grava a sessão do Google direto. Com `expectedSub` no fluxo, ele confere o `sub` do JWT antes de gravar; diferente, recusa com um motivo novo, `differentAccount`, e não grava nada.
- **Igual:** `Session.save(tokens)` troca os tokens sem publicar `ended`, então a guarda de rotas não navega.
- **Teste:** `sub` igual e diferente, para os quatro provedores, conferindo o armazenamento seguro depois.

## Navegador do sistema (NFR2.8)

Strava e Garmin usam só o `WebAuthLauncher` (`flutter_web_auth_2`, que usa ASWebAuthenticationSession e Custom Tabs) ou o `url_launcher` com `LaunchMode.externalApplication` (performance-design.md). Nenhum `WebView` no app: o pacote `webview_flutter` não entra no `pubspec.yaml`, e um teste confere o modo de abertura passado ao lançador falso.

## Nada sensível sai do aparelho (NFR2.5)

- **Rede segura do `ErrorReporter`:** ganha um padrão para `https://<qualquer host>/auth/(strava|garmin)/callback` com o que vier depois, trocado por `[removido]`. O `code` do Strava (40 caracteres) já cai no padrão de sequências longas; o padrão novo cobre o caminho e a consulta inteira.
- **Breadcrumbs:** os de navegação e HTTP que tenham `/auth/strava/callback`, `/auth/garmin/callback` ou `/auth/apple` vão sem consulta e sem corpo; os de console continuam descartados.
- **Logger de depuração:** o corpo de `/auth/strava`, `/auth/garmin` e `/auth/apple` não é registrado, como o das outras rotas de auth da U1.
- **Teste:** um login com falha em cada etapa, com valores de teste conhecidos para `code`, `state`, `verifier`, `nonce`, `identityToken` e `authorizationCode`; o teste captura todos os eventos e linhas de log e procura esses valores.

## Só identificadores públicos no binário (NFR2.6)

- `STRAVA_CLIENT_ID`, `GARMIN_CLIENT_ID` e `WEB_ORIGIN` entram em `env/<sabor>.json` (`--dart-define-from-file`). O `BuildConfig` falha no arranque, nomeando a chave, se faltar uma, e se `WEB_ORIGIN` não for `https://`.
- Nenhum `client_secret`: a troca do código é feita pelo `runmid-api`. O `scripts/check_secrets.sh` da U1 já procura `client_secret` no código; a busca no APK/IPA é da U14.

## Sair (NFR2.10)

`SignOutAction` só chama `Session.signOut()` da U1, depois do [ Sair ] do `ConfirmDialog`. A U1 já apaga tokens e fluxo pendente e cancela as requisições antes de publicar `ended(signedOut)`. Se uma reautenticação estiver aberta, ela termina com `false` (performance-design.md).

## Relatório de erro e rollout (NFR8.1, NFR7.1)

- Cada L6 gera um evento só: `ErrorReporter.loginFailed(provider, stage, errorClass)`, com `stage` em `atProvider | exchanging` e `errorClass` em (variante de `ApiError`) | `expired` | `providerError` | `rejected`. O cancelamento pelo corredor não chama nada.
- O evento vai como `message` fixa ("login_failed") com esses três valores em `tags`, para o Sentry agrupar por provedor e versão sem texto livre.
- **Sucesso de login no rollout (NFR7.1):** falhas por provedor e versão no Sentry, mais os logins bem-sucedidos dos logs do backend (`event=auth_apple` da U3; os logs atuais de Strava e Garmin). A conta exata fica com a fase de Operação [assumption].

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Retorno forjado ou de outra tentativa | `state` de 32 bytes, fluxo pendente, 5 min, host e caminho exatos | NFR2.1, NFR2.4 |
| `code` do Garmin interceptado | PKCE S256 com `verifier` só no armazenamento seguro | NFR2.2 |
| Replay do token da Apple | `nonce` novo por tentativa, só em memória | NFR2.3 |
| Vazamento por log ou Sentry | padrão novo na rede segura; evento com 3 valores fixos | NFR2.5, NFR8.1 |
| Troca de conta na reautenticação | `expectedSub` conferido antes de gravar, inclusive no Google | NFR2.7 |
| `client_secret` no binário | só ids públicos por sabor; `check_secrets.sh` | NFR2.6 |
| Outro app nos mesmos caminhos | App Links verificados por sabor; Universal Links pelos entitlements | NFR2.4 |
| WebView capturando credenciais | só navegador do sistema e folha da Apple | NFR2.8 |
