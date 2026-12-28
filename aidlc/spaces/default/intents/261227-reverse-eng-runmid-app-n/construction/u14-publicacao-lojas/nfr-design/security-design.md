# Desenho de segurança e de liberação — U14 u14-publicacao-lojas

Fontes: `construction/u14-publicacao-lojas/nfr-requirements/security-requirements.md` (security-requirements) e `tech-stack-decisions.md` (tech-stack-decisions), com a revisão `reviews/review-01.md` (R-01, R-02 e R-03 resolvidos aqui); `inception/units-generation/unit-of-work.md` (unit-of-work), seção "### U14" (a U14 não tem Design Funcional); `inception/contract-design/contract-summary.md` (contract-summary), "Regras de dono e de mudança"; `construction/u1-esqueleto/nfr-design/security-design.md`, NFR2.4; `team.md` (Deployment, Testing Posture) e `project.md` (Forbidden); o código do `runmind-app-flutter`, conferido em 27/dez/2026: `Makefile`, `scripts/check_secrets.sh`, `scripts/version_gate.sh`, `env/prod.example.json`, `.gitignore` (`/env/*.json`), `android/app/build.gradle.kts` (`targetSdk = 34`, `versionCode = 1000`, `KEYSTORE_*`) e `ios/Runner` (sem `PrivacyInfo.xcprivacy`).

A U14 é `packaging`: não tem tela nem servidor. Ela é o caminho do binário de produção (`com.br.runmind.app`) até as duas lojas.

## Caminho do envio

```mermaid
flowchart LR
  A[main limpo] --> B[make check, secrets, version-gate, crashlytics-gate]
  B --> C[tag de versão]
  C --> D[build prod AAB e IPA da tag]
  D --> E[scan_binary.sh]
  E --> F[fumaça prod + rodada em aparelho]
  F --> G[envio manual às lojas]
```
<!-- Text fallback: com main limpo, rodam make check, secrets, version-gate e crashlytics-gate; só então a tag de versão é criada; o AAB e o IPA de prod saem da tag; o scan_binary.sh varre os dois; depois vêm o fumaça no prod e a rodada em aparelho; por fim o envio manual às lojas. Qualquer passo vermelho para o caminho. -->

Cada passo vermelho para o caminho. As saídas de cada passo vão para `store/release-checklist.md`, com o commit da tag e o `git status` limpo.

## Busca de segredos no binário (NFR2.23, NFR2.4; R-02)

`scripts/scan_binary.sh <app.aab> <app.ipa>`, em `sh`, com `unzip`, `grep`, `strings`, `plutil`, `codesign` e `bundletool` (este último só para ler o manifesto, ver NFR3.3).

| Passo | Como |
|---|---|
| Extrair tudo | `unzip -qq -o` de cada arquivo numa pasta temporária. Depois, todo `.zip`, `.jar`, `.aar` e `.apk` achado lá dentro também é extraído, até não sobrar nenhum. Assim entram `base/lib/*/libapp.so` (AAB), `lib/*/libapp.so` (APK), `Payload/Runner.app/Frameworks/App.framework/App` e o executável `Runner` (IPA) |
| Converter o que é binário de texto | `plutil -convert xml1` em cada `.plist` copiado; `codesign -d --entitlements :-` no `Runner.app` |
| Varrer bytes | `grep -r -a -l -E` com os padrões abaixo em todos os arquivos extraídos, inclusive `.so`, `App` e `Runner` |
| Varrer UTF-16 | `strings -el` em `libapp.so`, `App` e `Runner`, e o mesmo `grep` na saída, porque o Dart guarda texto fora do Latin-1 em dois bytes [assumption] |
| Valores reais | `grep -a -F -f ~/.runmind/secret-values.txt` (fora do git; um valor por linha: segredos do `runmid-api`, do `cara-cracha`, das lojas, do Stripe, do Sentry) |
| Resultado | lista só o arquivo e o rótulo do padrão, nunca o valor achado, para o checklist não guardar o segredo; sai com código 1 se achar algo |

**Padrões:** `client_secret` com valor (o mesmo do `check_secrets.sh`), `BEGIN [A-Z ]*PRIVATE KEY`, `"type": "service_account"`, `appl_` e `goog_` com 20 ou mais caracteres (RevenueCat), `sk_live_` e `rk_live_` (Stripe), `sntrys_` (token de autenticação do Sentry) [assumption: formato atual do token].

**Teste do próprio script:** `scripts/test_scan_binary.sh` monta dois arquivos falsos com `zip`: um AAB com `base/lib/arm64-v8a/libapp.so` contendo `sk_live_` seguido de um valor falso, e um IPA com `App.framework/App` contendo um `BEGIN RSA PRIVATE KEY`. O script tem que falhar nos dois e passar nas versões sem o texto plantado. Isso roda sem build real e entra no checklist.

## Configuração do build (NFR2.24)

- `env/prod.json` fica fora do git (`.gitignore`: `/env/*.json`, exceto `*.example.json`).
- **Lista do que pode ir:** as chaves de `env/prod.json` têm de ser as mesmas de `env/prod.example.json` (hoje `FLAVOR`, as quatro URLs, `SENTRY_DSN`, `APP_STORE_ID`, `PLAY_PACKAGE`; a U6 acrescenta o client ID do Strava no exemplo). Uma chave a mais faz o `scan_binary.sh` parar antes de varrer, porque tudo o que vai por `--dart-define-from-file` fica legível no binário.
- Os valores reais de `env/prod.json` não são segredo; o client ID do Strava é conferido contra o do backend no fumaça do prod (ver abaixo), por causa da divergência já conhecida na web (`team.md`, Deployment).

## SDKs que não podem entrar (NFR2.25)

- `make crashlytics-gate` (existe) e uma checagem nova no `scan_binary.sh`: `purchases_flutter`, `RevenueCat` e `FirebaseCrashlytics` nem no `pubspec.lock` nem nos binários extraídos.
- Sem usuários do Capacitor (ADR-008), o desligamento do RevenueCat não depende de assinante.

## Chaves de assinatura e token do Sentry (NFR2.26, NFR2.27)

| Item | Onde fica | Controle |
|---|---|---|
| Chave de upload do Android | arquivo fora do repositório, apontado por `KEYSTORE_PATH`; senhas em `KEYSTORE_PASSWORD` e `KEY_PASSWORD` (já é assim no `build.gradle.kts`) | Play App Signing ligado; cópia da chave e das senhas no Secret Manager do Google Cloud [assumption] |
| Certificados e perfis da Apple | Keychain do mantenedor | gerados no Xcode; nada no repositório |
| `SENTRY_AUTH_TOKEN` | variável de ambiente da máquina | o `sentry_dart_plugin` lê do ambiente; `sentry.properties` não é versionado |

- **Regra nova no `check_secrets.sh`:** `git ls-files` não pode listar `*.jks`, `*.keystore`, `*.p12`, `*.p8`, `*.mobileprovision` nem `sentry.properties`.
- **Ajuste no build:** hoje o padrão de `KEYSTORE_PATH` é `keystore/release.jks` dentro de `android/app`; o `.gitignore` ganha `android/app/keystore/` para essa pasta nunca entrar no git.

## Privacidade e declarações (NFR3.1 a NFR3.5)

| Peça | Desenho |
|---|---|
| `ios/Runner/PrivacyInfo.xcprivacy` | `NSPrivacyTracking` falso; `NSPrivacyTrackingDomains` vazio; `NSPrivacyCollectedDataTypes` com os tipos da tabela única; `NSPrivacyAccessedAPITypes` com `UserDefaults` (motivo `CA92.1`, dados do próprio app) [assumption: os outros motivos saem do relatório do Xcode] |
| Relatório do Xcode | "Generate Privacy Report" no arquivo de release; guardado no checklist; todo SDK do `pubspec.lock` tem o seu manifesto |
| Tabela única `store/data-declarations.md` | uma linha por tipo de dado: identificador, nome e e-mail, conteúdo do chat e imagens, perfil de treino com lesões e dor, atividades do Strava, histórico de compras, dados de crash. Colunas: Apple (rótulo), Play (Data Safety), xcprivacy, para quê, ligado à conta, rastreamento (sempre não). Os três destinos são preenchidos a partir dela |
| Data Safety | leva `https://runmind.com.br/exclusao-de-dados` como link de exclusão |
| Notas de revisão `store/review-notes.md` | sem ATT e sem rastreamento; login só social, com Sign in with Apple; sem HealthKit nem Health Connect; compras pela loja, validadas no servidor; exclusão em Configurações > Conta; conta de teste |
| Política `https://runmind.com.br/privacidade` | a mesma URL nas duas lojas e na aba Conta; aberta e conferida antes do primeiro envio (U5) |

**Sem Saúde no binário (NFR3.3):** o `scan_binary.sh` lê o manifesto mesclado do AAB com `bundletool dump manifest` e para se achar `android.permission.health.`, `READ_HEALTH_DATA_IN_BACKGROUND` ou `FOREGROUND_SERVICE_HEALTH`; nos entitlements e no `Info.plist` do IPA, para se achar `com.apple.developer.healthkit` ou `NSHealth`.

**Conta de teste para o revisor:** uma conta Google criada só para isso, com plano Pro liberado no servidor; a senha fica só no campo de credenciais do App Store Connect e do Play Console, nunca em `store/review-notes.md`.

## Exigências da loja na data do envio (NFR1.5; R-01)

- **Android:** o `targetSdk` é o que o Google Play exige no dia do envio, conferido no Play Console antes do build. A API 35 é só o piso já conhecido; o `targetSdk = 34` de hoje sobe ao menos até ela.
- **iOS:** o Xcode e o SDK de iOS usados no build são os que o App Store Connect exige no dia do envio, conferidos na página de requisitos de envio da Apple antes do build.
- O valor conferido e a data vão para o checklist. O mínimo continua iOS 15 e `minSdk` 28.

## Número de versão (NFR1.6)

`versionCode` e `versionName` do Android passam a ler `flutter.versionCode` e `flutter.versionName` (os fixos 1000 e "1.0.0" saem do `build.gradle.kts`). `make version-gate` continua; `aapt2 dump badging` confere no APK gerado.

## Rodada em aparelho: `staging` e `prod` (NFR4.16, NFR9.9, NFR10.8; R-03)

| Binário | O que roda | Por quê |
|---|---|---|
| `staging`, release | rodada completa: login, chat, Strava, compra de teste e restauração (testadores de licença e StoreKit), exclusão de conta, M1 com 426, VoiceOver, TalkBack, fonte em 200% | compra e exclusão não podem ser testadas com dinheiro e conta reais |
| `prod`, o mesmo AAB e IPA do envio | fumaça curto: abrir, entrar com a conta de teste, mandar uma mensagem no chat, abrir a aba Integrações e conectar o Strava; medir a abertura a frio (`adb shell am start -W`, média de 5) | confere as URLs, o client ID do Strava e a assinatura do binário que vai para a loja |

- O `prod` é instalado do próprio AAB com `bundletool build-apks --connected-device` e, no iOS, pela build do TestFlight interno, que é o mesmo IPA.
- **Diferença aceita:** entre os dois sabores mudam só pacote, URLs, client ID, DSN e a faixa STAGING; a lógica é a mesma. O fumaça do `prod` cobre o que muda.

## Controles do rollout (NFR7.1 a NFR7.4, NFR8.5, NFR8.6)

A promoção é da fase de Operação; aqui ficam só as travas que o binário e o checklist já trazem.

- **Antes do Internal:** U3 (revogação da Apple) e U4 (compras) no ar, com a data do último deploy de cada serviço anotada; fonte dos números de login e de reconexão do Strava escolhida; crash de teste no `staging` visto no Sentry com arquivo e linha.
- **Na janela (Internal → 20% → 100%):** nenhum deploy de `runmid-api`, `cara-cracha`, `chat-agent` ou `backoffice`.
- **Rollback:** pausar o rollout escalonado (Play) ou a liberação em fases (iOS) e forçar a atualização com HTTP 426 + `X-RunMind-Version`; a correção sai numa versão nova pelo mesmo caminho.

## Ameaças e controles

| Ameaça | Controle | Requisito |
|---|---|---|
| Segredo dentro do AAB/IPA | extração completa, `grep -a` e UTF-16, lista local de valores reais; teste do script com segredo plantado | NFR2.23, NFR2.4 |
| Segredo no `--dart-define` | chaves de `env/prod.json` iguais às do exemplo | NFR2.24 |
| SDK do RevenueCat ou Crashlytics no binário | `crashlytics-gate` e busca no `pubspec.lock` e nos binários | NFR2.25 |
| Chave de assinatura no git ou perdida | extensões barradas no `check_secrets.sh`; Play App Signing; cópia no Secret Manager | NFR2.26 |
| Token do Sentry no repositório | só no ambiente; `sentry.properties` fora do git | NFR2.27 |
| Declaração de dados errada | tabela única para as três declarações; relatório do Xcode | NFR3.1, NFR3.2 |
| Permissão de Saúde no binário | leitura do manifesto mesclado e dos entitlements | NFR3.3 |
| Revisão recusada por falta de contexto | notas de revisão e conta de teste fora do repositório | NFR3.4 |
| Política de privacidade divergente | uma só URL, conferida antes do envio | NFR3.5 |
