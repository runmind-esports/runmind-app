# Plano de geração de código — U14 u14-publicacao-lojas

## Summary

- Builds: o que vai junto com o binário de produção (`com.br.runmind.app`) para as duas lojas, sem enviar nada: HealthKit fora dos entitlements (ADR-007), `versionCode`/`versionName` lidos do `pubspec.yaml` e `targetSdk` subindo para o nível do Play, `PrivacyInfo.xcprivacy`, texto de permissão da galeria em PT-BR e EN, busca de segredos e de permissões de Saúde dentro do AAB/IPA (`scan_binary.sh`), build de release a partir da tag (`release_build.sh`, `check_badging.sh`, `make release-check`), envio de símbolos ao Sentry e a pasta `store/` (fichas PT-BR/EN, notas de revisão, tabela única de dados e checklist de envio)
- Touches: `../runmind-app-flutter` — cria `scripts/{scan_binary,release_build,check_badging}.sh` e os testes `scripts/test_*.sh`, `ios/Runner/PrivacyInfo.xcprivacy`, `ios/Runner/{pt-BR,en}.lproj/InfoPlist.strings`, `store/` e `test/release/`; ajusta `android/app/build.gradle.kts`, `ios/Runner/Runner-{prod,staging}.entitlements`, `scripts/check_secrets.sh`, `.gitignore`, `Makefile` e `pubspec.yaml` (dev); edição pontual, nomeada, em `ios/Runner/Info.plist` e `ios/Runner.xcodeproj/project.pbxproj`, que têm mudanças do usuário sem commit (ver "Pontos para o usuário decidir")
- Tests: cerca de 78 testes novos — 47 testes Dart de configuração em `test/release/` (leem manifestos, entitlements, plist, Gradle, `pubspec.yaml`, `Makefile` e `store/`) e 31 casos em 4 scripts de teste de shell com arquivos falsos montados na hora; todos escritos antes da mudança, falhando primeiro

Fontes: `nfr-requirements/security-requirements.md` (NFR2.23 a NFR2.27, NFR3.1 a NFR3.5) e `tech-stack-decisions.md` (NFR1.5, NFR1.6, NFR4.16, NFR5.10, NFR6.5, NFR7.1 a NFR7.4, NFR8.5, NFR8.6, NFR9.9, NFR10.8); `nfr-design/security-design.md` (caminho do envio, busca no binário, configuração do build, chaves, privacidade, número de versão, rodada em aparelho); `infrastructure-design/infrastructure-specification.md` (tabela "Ajustes de build e de plataforma", chaves, consoles), `cicd-pipeline.md` (condições de entrada, etapas 1 a 15, promoção, volta atrás, item aberto do 426) e `monitoring-design.md` (números de cada degrau e suas fontes); `inception/units-generation/unit-of-work.md` ("### U14"; a U14 não tem Design Funcional, a pasta `functional-design/` só tem o diário vazio); `inception/requirements-analysis/requirements.md` (FR12.1, FR12.3, FR12.4, NFR3, C-R2, C-R4); `inception/user-stories/stories.md` (US12.1, AC12.1.1 a AC12.1.3); `inception/contract-design/contract-summary.md` ("Regras de dono e de mudança"); `team.md` (Deployment, Testing Posture, Way of Working) e `project.md` (Forbidden).

Testing Contract: `custom` (`sha256:4630f7c7de302603a75b7e2a6fad7b109c312d533b897ab229e020b526a2bfe9`). A U14 não tem lógica de app em `lib/`: o que ela entrega é configuração de build e scripts. Pela ordem do time, a "lógica" aqui são as regras de checagem: cada mudança de configuração e cada script tem o teste escrito antes, falhando, e depois passando. Estratégia Standard: 5 a 8 testes por componente (cada script e cada grupo de arquivos de configuração conta como um componente). O piso de 60% de linhas é medido pelo Build and Test na suíte inteira; esta unidade não acrescenta código em `lib/`, então não mexe no número.

Código conferido em 28/dez/2026, só leitura (`runmind-app-flutter`, com o trabalho das U2, U6 a U10, U12 e U13 ainda sem commit):
- `android/app/build.gradle.kts`: `compileSdk = 36`, `minSdk = 28`, `targetSdk = 34`, `versionCode = 1000` e `versionName = "1.0.0"` fixos; comentário defasado "minSdk and targetSdk remain at the planned values (23 / 34)"; assinatura por `KEYSTORE_PATH` (padrão `keystore/release.jks`), `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`.
- `pubspec.yaml`: `version: 2.0.0+1000`; `image_picker` (galeria do chat, U8); sem `sentry_dart_plugin`.
- `ios/Runner/Runner-prod.entitlements` e `Runner-staging.entitlements` (sem mudança do usuário): `com.apple.developer.healthkit` = true e `com.apple.developer.healthkit.access` = `[]`, além de Sign in with Apple e Associated Domains (`applinks:runmind.com.br` / `applinks:staging.runmind.com.br`). Ligados pelo `CODE_SIGN_ENTITLEMENTS` de `ios/Flutter/{prod,staging}.xcconfig`.
- `ios/Runner/Info.plist` (com mudança do usuário sem commit): sem nenhuma chave `NS*UsageDescription`; tem `CFBundleURLTypes` (`runmind`), `FlutterDeepLinkingEnabled` falso e `UIApplicationSceneManifest`. `ios/Runner/PrivacyInfo.xcprivacy` não existe; não há `*.lproj/InfoPlist.strings`.
- `ios/Runner.xcodeproj/project.pbxproj` (com mudança do usuário sem commit): `IPHONEOS_DEPLOYMENT_TARGET = 15.0`; `knownRegions` sem `pt-BR`.
- `android/app/src/{main,prod,staging}/AndroidManifest.xml`: nenhuma permissão de Saúde.
- `scripts/check_secrets.sh` (padrões da U1 e da U12), `scripts/version_gate.sh` (build > 6), `scripts/check_coverage.sh`; `Makefile` com `check`, `secrets`, `version-gate`, `crashlytics-gate`.
- `.gitignore`: `/env/*.json` (exceto `*.example.json`), `app.*.symbols`; sem `android/app/keystore/` nem `sentry.properties`. `env/prod.example.json`: `FLAVOR`, as quatro URLs, `SENTRY_DSN`, `APP_STORE_ID`, `PLAY_PACKAGE`, `STRAVA_CLIENT_ID`, `GARMIN_CLIENT_ID`, `WEB_ORIGIN`.
- `lib/core/observability/error_reporter.dart`: `environment` = sabor; release e dist ficam no padrão do `sentry_flutter` (`com.br.runmind.app@X.Y.Z+N`, dist = N).

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`, em `main`. **Nada é commitado, nenhuma tag é criada e nada é enviado às lojas nesta unidade**: o envio, a tag, o build de release real, os consoles e a promoção ficam com o mantenedor, guiados pelo `store/release-checklist.md`. **Backend intocado** (C-T1); nada fora do Google Cloud (C-T3). **Segredos só por nome**: `KEYSTORE_*`, `SENTRY_AUTH_TOKEN`, `~/.runmind/secret-values.txt`, a chave de API do App Store Connect e a conta de teste do revisor nunca aparecem com valor no repositório. **Não toca:** `ios/Flutter/ephemeral/`, `ios/Podfile`, `ios/Podfile.lock`, `ios/Flutter/AppFrameworkInfo.plist`, `ios/Runner/AppDelegate.swift`, `prod.xcscheme`, as pastas `swiftpm/`, `ios/Flutter/*.xcconfig`, `codemagic.yaml`, `lib/` e `test/` das outras unidades. Nenhum `pod install`, `flutter build ios` ou `flutter build appbundle` roda nesta unidade (regerariam arquivos de `ios/`). Em `Info.plist` e `project.pbxproj`, só as inserções nomeadas na Etapa 6 e na Etapa 7, sem regenerar nem reordenar o resto.

## Estrutura

```
runmind-app-flutter/
  Makefile                               # + release-check, scan-binary, release-build
  .gitignore                             # + android/app/keystore/, sentry.properties
  pubspec.yaml                           # + sentry_dart_plugin (dev, versão exata) e bloco sentry:
  android/app/build.gradle.kts           # versionCode/versionName do pubspec; targetSdk; comentário
  ios/Runner/Runner-prod.entitlements    # - healthkit, - healthkit.access
  ios/Runner/Runner-staging.entitlements # - healthkit, - healthkit.access
  ios/Runner/Info.plist                  # + NSPhotoLibraryUsageDescription (só essa chave)
  ios/Runner/PrivacyInfo.xcprivacy       # novo
  ios/Runner/pt-BR.lproj/InfoPlist.strings
  ios/Runner/en.lproj/InfoPlist.strings
  ios/Runner.xcodeproj/project.pbxproj   # + referências de PrivacyInfo e InfoPlist.strings, + pt-BR
  scripts/
    check_secrets.sh                     # + extensões de chave e sentry.properties
    scan_binary.sh                       # novo (NFR2.23, NFR2.24, NFR2.25, NFR3.3)
    check_badging.sh                     # novo (NFR1.5, NFR1.6)
    release_build.sh                     # novo (NFR5.10, NFR8.5)
    test_scan_binary.sh                  # novo
    test_check_secrets.sh                # novo
    test_check_badging.sh                # novo
    test_release_build.sh                # novo
  store/
    listing/pt-BR/listing.md
    listing/en-US/listing.md
    review-notes.md
    data-declarations.md
    release-checklist.md
  test/release/
    entitlements_test.dart
    android_build_test.dart
    android_manifest_test.dart
    ios_info_plist_test.dart
    privacy_manifest_test.dart
    repo_hygiene_test.dart
    release_tooling_test.dart
    store_docs_test.dart
    release_skeleton_test.dart
```

A U14 é `packaging`: não há `lib/features/` nem camadas `data/`/`domain/`/`presentation/`. Os scripts seguem o estilo de `check_secrets.sh` (`sh`, `set -eu`, sem dependência nova).

## Elementos de dados

| Elemento | Onde | Quem pede |
|---|---|---|
| Entitlements: saem `com.apple.developer.healthkit` e `com.apple.developer.healthkit.access` (prod e staging); ficam `com.apple.developer.applesignin` e `com.apple.developer.associated-domains` | `ios/Runner/Runner-{prod,staging}.entitlements` | NFR3.3; ADR-007; infrastructure-specification "Ajustes de build e de plataforma" |
| `versionCode = flutter.versionCode`, `versionName = flutter.versionName` (hoje 1000 e "2.0.0", do `pubspec.yaml`) | `android/app/build.gradle.kts` | NFR1.6 |
| `targetSdk` no nível exigido pelo Play, no mínimo 35 (padrão proposto 36, ver ponto 3); `minSdk = 28` mantido | `android/app/build.gradle.kts` | NFR1.5; security-design "Exigências da loja" |
| Chave `NSPhotoLibraryUsageDescription` (texto base em PT-BR) | `ios/Runner/Info.plist` | NFR6.5 (textos de permissão); galeria do chat da U8 (`image_picker`) |
| `NSPhotoLibraryUsageDescription` traduzida | `ios/Runner/pt-BR.lproj/InfoPlist.strings`, `ios/Runner/en.lproj/InfoPlist.strings` | NFR6.5 |
| `NSPrivacyTracking` = false; `NSPrivacyTrackingDomains` = []; `NSPrivacyCollectedDataTypes` com `NSPrivacyCollectedDataTypeUserID`, `Name`, `EmailAddress`, `OtherUserContent` (chat), `PhotosorVideos` (imagens anexadas), `Health` (perfil com lesões e relato de dor), `Fitness` (atividades do Strava), `PurchaseHistory`, `CrashData`, cada um com `NSPrivacyCollectedDataTypeLinked`, `NSPrivacyCollectedDataTypeTracking` = false e `NSPrivacyCollectedDataTypePurposes` = `AppFunctionality`; `NSPrivacyAccessedAPITypes` com `NSPrivacyAccessedAPICategoryUserDefaults` / `CA92.1` | `ios/Runner/PrivacyInfo.xcprivacy` | NFR3.1, NFR3.2; security-design "Privacidade e declarações" |
| Tabela única de dados: uma linha por tipo (identificador; nome e e-mail; conteúdo do chat e imagens; perfil de treino com lesões e dor; atividades do Strava; histórico de compras; dados de crash), colunas Apple (rótulo), Play (Data Safety), xcprivacy, para quê, ligado à conta, rastreamento (sempre "não"); link de exclusão `https://runmind.com.br/exclusao-de-dados` | `store/data-declarations.md` | NFR3.2; security-design |
| Lista local de valores reais, um valor por linha, fora do git | `~/.runmind/secret-values.txt` (lida pelo `scan_binary.sh`; nunca criada pelo plano) | NFR2.23; security-design; cicd-pipeline "Condições de entrada" |
| Lista de chaves permitidas no `--dart-define-from-file` = as chaves de `env/prod.example.json` | `scripts/scan_binary.sh` | NFR2.24 |
| Release e dist do Sentry: `SENTRY_RELEASE=com.br.runmind.app@X.Y.Z+N`, `SENTRY_DIST=N`; bloco `sentry:` no `pubspec.yaml` com `upload_debug_symbols: true` e sem `auth_token` (o token vem de `SENTRY_AUTH_TOKEN`; org e projeto de `SENTRY_ORG`/`SENTRY_PROJECT` no ambiente) | `scripts/release_build.sh`; `pubspec.yaml` | NFR8.5, NFR2.27; monitoring-design (release `com.br.runmind.app@X.Y.Z+N`) |
| `.gitignore`: `android/app/keystore/` e `sentry.properties` | `.gitignore` | NFR2.26, NFR2.27 |

Nenhuma tabela, entidade ou campo de app é criado. Os scripts aceitam variáveis de ambiente que apontam para as ferramentas e arquivos (`SECRET_VALUES_FILE`, `ENV_FILE`, `ENV_EXAMPLE_FILE`, `BUNDLETOOL`, `CODESIGN`, `REQUIRED_TARGET_SDK`), com o padrão do desenho; elas existem para os testes trocarem a ferramenta real por um dublê e não guardam dado nenhum.

## Etapas

### Prontidão

- [x] **Etapa 1 — Prontidão dos testes.** No `runmind-app-flutter`, rodar `make codegen` e o comando de prontidão de `unit-test-instructions.md` (`flutter test test/core/runner_ready_test.dart`); depois `make secrets`, `make version-gate` e `make crashlytics-gate` para registrar a linha de base (brownfield). Conferir que `zip`, `unzip`, `strings`, `plutil` e `git` existem na máquina (macOS); `bundletool`, `aapt2` e `codesign` reais não são usados nos testes (dublês). Nenhum pacote novo para os testes.

### Fatia mínima de ponta a ponta (walking skeleton do caminho de envio)

- [x] **Etapa 2 — Do repositório à busca no binário, no mínimo** (`project.md`/`team.md`: walking skeleton por capacidade; AC12.1.1, NFR2.23, NFR5.10). Primeiro os testes falhando: `scripts/test_scan_binary.sh` com 2 casos (AAB falso com `base/lib/arm64-v8a/libapp.so` contendo `sk_live_` + valor falso → sai 1 e mostra só arquivo e rótulo; o mesmo AAB sem o texto → sai 0) e `test/release/release_skeleton_test.dart` (1: o `Makefile` tem o alvo `release-check` e ele chama `secrets`, `version-gate`, `crashlytics-gate` e `scripts/test_scan_binary.sh`). Depois o mínimo: `scripts/scan_binary.sh <aab> [ipa]` que só extrai e procura os padrões de texto; alvo `release-check` no `Makefile`; `store/release-checklist.md` com o esqueleto das etapas 1 a 15 do cicd-pipeline. Fim da fatia: `make release-check` roda de ponta a ponta sem build real.

### Configuração e scripts, com teste escrito antes (falha primeiro, passa depois)

- [x] **Etapa 3 — HealthKit fora dos entitlements** (`ios/Runner/Runner-{prod,staging}.entitlements`; NFR3.3, ADR-007). Testes antes (4), em `test/release/entitlements_test.dart` (lidos com `plutil -convert json`): prod sem `com.apple.developer.healthkit` nem `.access`; staging idem; Sign in with Apple (`Default`) nos dois; Associated Domains `applinks:runmind.com.br` no prod e `applinks:staging.runmind.com.br` no staging. Mudança: tirar as duas chaves e o comentário "HealthKit (consumed by P3b)" dos dois arquivos, sem tocar no resto (os dois arquivos não têm mudança do usuário).
- [x] **Etapa 4 — Número de versão e `targetSdk` do Android** (`android/app/build.gradle.kts`; NFR1.5, NFR1.6, R-02). Testes antes (6), em `test/release/android_build_test.dart`: `versionCode = flutter.versionCode`; `versionName = flutter.versionName`; nenhum `versionCode = <número>` fixo; `targetSdk` ≥ 35 e ≤ `compileSdk`; `minSdk = 28`; o comentário "(23 / 34)" saiu; a assinatura lê as quatro variáveis `KEYSTORE_PATH`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD` e não tem senha literal. Mudança: as duas linhas passam a ler `flutter.versionCode`/`flutter.versionName`; `targetSdk` sobe (ponto 3); o comentário defasado é reescrito com os valores reais.
- [x] **Etapa 5 — Sem Saúde nos manifestos do Android** (`android/app/src/{main,prod,staging}/AndroidManifest.xml`; NFR3.3). Testes antes (3), em `test/release/android_manifest_test.dart`: nenhum dos três manifestos tem `android.permission.health.`; nenhum tem `READ_HEALTH_DATA_IN_BACKGROUND` nem `FOREGROUND_SERVICE_HEALTH`; `android:allowBackup="false"` continua no `main` (U1). Hoje os três já passam: os testes são a trava para o que vier depois; nenhuma mudança de arquivo. (O manifesto mesclado do binário é conferido pelo `scan_binary.sh`, Etapa 9.)
- [x] **Etapa 6 — Permissão da galeria em PT-BR e EN** (`ios/Runner/Info.plist`, `ios/Runner/{pt-BR,en}.lproj/InfoPlist.strings`, `project.pbxproj`; NFR6.5, NFR3.3). Testes antes (6), em `test/release/ios_info_plist_test.dart`: `NSPhotoLibraryUsageDescription` presente e não vazia no `Info.plist`; nenhuma chave `NSHealth*`, `NSUserTrackingUsageDescription` nem `NSCameraUsageDescription` (ponto 2); as chaves do usuário continuam (`CFBundleURLTypes` com `runmind`, `FlutterDeepLinkingEnabled` falso, `UIApplicationSceneManifest`), para provar que nada foi sobrescrito; os dois `InfoPlist.strings` têm a mesma chave e texto não vazio; o texto PT-BR e o EN são diferentes; o `project.pbxproj` tem o grupo `InfoPlist.strings` no alvo `Runner` com `pt-BR` e `en` e `pt-BR` em `knownRegions`. Mudança: **edição pontual** do `Info.plist` — inserir só o par `<key>NSPhotoLibraryUsageDescription</key><string>…</string>` antes de `UIApplicationSceneManifest`; criar os dois `.strings`; no `project.pbxproj`, só as entradas nomeadas no ponto 1. Texto PT-BR: "O RunMind usa suas fotos só quando você escolhe uma imagem para enviar ao coach no chat."; EN: "RunMind uses your photos only when you pick an image to send to your coach in the chat."
- [x] **Etapa 7 — `PrivacyInfo.xcprivacy`** (`ios/Runner/PrivacyInfo.xcprivacy`, `project.pbxproj`; NFR3.1, NFR3.2). Testes antes (8), em `test/release/privacy_manifest_test.dart` (lido com `plutil -convert json`): o arquivo é um plist válido; `NSPrivacyTracking` falso; `NSPrivacyTrackingDomains` vazio; os nove tipos de "Elementos de dados" presentes e nenhum outro; todo tipo com `Tracking` falso e propósito `AppFunctionality`; `UserDefaults` com `CA92.1`; cada linha da coluna xcprivacy de `store/data-declarations.md` existe no arquivo e vice-versa (tabela única, NFR3.2); o `project.pbxproj` tem `PrivacyInfo.xcprivacy` na fase Resources do alvo `Runner`. Mudança: criar o arquivo; no `project.pbxproj`, só as entradas do ponto 1. Os manifestos dos SDKs vêm com os próprios pacotes; o relatório do Xcode é passo do checklist (etapa 12 do cicd-pipeline).
- [x] **Etapa 8 — Chaves de assinatura e token fora do git** (`scripts/check_secrets.sh`, `.gitignore`; NFR2.26, NFR2.27). Testes antes: `scripts/test_check_secrets.sh` (7), que monta um repositório git temporário com uma cópia do script: `*.jks`, `*.keystore`, `*.p12`, `*.p8`, `*.mobileprovision` e `sentry.properties` versionados → sai 1 cada um (6); repositório limpo → sai 0 (1); e `test/release/repo_hygiene_test.dart` (2): `.gitignore` tem `android/app/keystore/` e `sentry.properties`. Mudança: regra nova no `check_secrets.sh` com `git ls-files` por essas extensões e nome (as regras atuais da U1 e da U12 ficam iguais); duas linhas no `.gitignore`.
- [x] **Etapa 9 — `scan_binary.sh` completo** (NFR2.23, NFR2.24, NFR2.25, NFR3.3; security-design "Busca de segredos no binário"). Testes antes: `scripts/test_scan_binary.sh` ganha mais 11 casos (13 no total), com AAB e IPA falsos montados com `zip` numa pasta temporária e dublês de `bundletool` e `codesign` por `BUNDLETOOL`/`CODESIGN`: IPA com `Payload/Runner.app/Frameworks/App.framework/App` contendo `BEGIN RSA PRIVATE KEY` → 1; `.apk` dentro de um `.zip` dentro do AAB com segredo → 1 (extração até não sobrar arquivo compactado); segredo gravado em UTF-16 no `libapp.so` → 1 (`strings -el`); valor de `SECRET_VALUES_FILE` no binário → 1 e a saída não contém o valor; `SECRET_VALUES_FILE` ausente ou vazio → 1 antes de varrer; `ENV_FILE` com chave a mais que `ENV_EXAMPLE_FILE` → 1 antes de varrer; manifesto do dublê de `bundletool` com `android.permission.health.READ_STEPS` → 1; entitlements do dublê de `codesign` com `com.apple.developer.healthkit` → 1; `Info.plist` do IPA com `NSHealthShareUsageDescription` → 1; `RevenueCat`/`FirebaseCrashlytics` no binário ou `purchases_flutter` no `pubspec.lock` → 1; `sntrys_` no binário → 1. Mudança: o script completo do security-design (extrair, `plutil -convert xml1`, entitlements por `codesign -d --entitlements :-`, `grep -r -a -l -E`, `strings -el`, `grep -a -F -f`), saída só com arquivo e rótulo, código 1 se achar algo; alvo `scan-binary` no `Makefile`.
- [x] **Etapa 10 — Conferência do Android gerado** (`scripts/check_badging.sh`; NFR1.5, NFR1.6). Testes antes: `scripts/test_check_badging.sh` (5), com saídas de `aapt2 dump badging` escritas no próprio teste: versão e build iguais ao `pubspec.yaml` → 0; `versionCode` diferente → 1; `versionName` diferente → 1; `minSdkVersion` diferente de 28 → 1; `targetSdkVersion` abaixo de `REQUIRED_TARGET_SDK` → 1. Mudança: o script lê a saída do `aapt2` (arquivo ou entrada padrão) e o `pubspec.yaml`.
- [x] **Etapa 11 — Build de release a partir da tag** (`scripts/release_build.sh`; NFR5.10, NFR8.5; cicd-pipeline etapas 7 a 12). Testes antes: `scripts/test_release_build.sh` (6), num repositório git temporário com tag: sem argumento → sai 2 com o uso; tag inexistente → 1; tag `vX.Y.Z+N` diferente do `version:` do `pubspec.yaml` da tag → 1; `env/prod.json` ausente → 1; `--dry-run` imprime, nesta ordem, `git worktree add` da tag numa pasta limpa, `flutter build appbundle --flavor prod --release --obfuscate --split-debug-info=<pasta da tag> --dart-define-from-file=env/prod.json`, o mesmo com `flutter build ipa`, `scan_binary.sh`, `check_badging.sh` e `dart run sentry_dart_plugin` com `SENTRY_RELEASE=com.br.runmind.app@X.Y.Z+N` e `SENTRY_DIST=N`; a saída nunca contém o valor de `KEYSTORE_PASSWORD`, `KEY_PASSWORD` nem `SENTRY_AUTH_TOKEN` postos no ambiente do teste. Mudança: o script (artefatos em `~/runmind-releases/<tag>/`, fora do git) e o alvo `release-build TAG=…` no `Makefile`. O build real nunca roda nesta unidade.
- [x] **Etapa 12 — Símbolos ao Sentry** (`pubspec.yaml`; NFR8.5, NFR2.27). Testes antes (3), em `test/release/release_tooling_test.dart`: `sentry_dart_plugin` em `dev_dependencies` com versão exata, sem `^`; o bloco `sentry:` tem `upload_debug_symbols: true` e não tem `auth_token`; `sentry.properties` não está no git. Mudança: `sentry_dart_plugin` na versão estável mais recente compatível com `sentry_flutter ^9.20.0` no dia [assumption: conferida no pub.dev na geração], `flutter pub get`, e o bloco `sentry:`.
- [x] **Etapa 13 — Alvos do `Makefile`** (NFR5.10; cicd-pipeline "Proposta"). Testes antes (2), em `test/release/release_tooling_test.dart`: `release-check` roda `codegen`, `check`, `secrets`, `version-gate`, `crashlytics-gate`, `test_scan_binary.sh` e `test_check_secrets.sh`, nessa ordem (etapas 1 a 6 do cicd-pipeline); `scan-binary` e `release-build` existem e chamam os scripts. Mudança: completar o `release-check` da Etapa 2 e documentar os três alvos no cabeçalho do `Makefile`.

### Documentos das lojas, com teste depois

- [x] **Etapa 14 — Pasta `store/`** (FR12.1, AC12.1.1, NFR3.2, NFR3.4, NFR3.5, NFR6.5; NFR4.16, NFR7.1 a NFR7.4, NFR8.6, NFR9.9, NFR10.8 no checklist). Arquivos: `listing/pt-BR/listing.md` e `listing/en-US/listing.md` (nome, subtítulo da App Store, descrição curta do Play, descrição completa, palavras-chave, lista das capturas a tirar na rodada em aparelho); `review-notes.md` (sem ATT e sem rastreamento; login só social, com Sign in with Apple no iOS; sem HealthKit nem Health Connect; compras pela loja, validadas no servidor; exclusão em Configurações > Conta; a conta de teste é citada só como "no campo de credenciais do console"); `data-declarations.md` (tabela única); `release-checklist.md` (condições de entrada, etapas 1 a 15 com comando e campo para a saída, rodada em `staging` e fumaça do `prod`, exigências das lojas no dia, consoles, promoção com data, percentual e os três números com fonte, congelamento do backend, volta atrás, o item aberto do 426 e os itens da U12 e da U13). Testes depois (12), em `test/release/store_docs_test.dart`: limites de tamanho em PT e EN (nome ≤ 30, subtítulo ≤ 30, descrição curta ≤ 80, completa ≤ 4.000, palavras-chave ≤ 100 caracteres) (2); as duas fichas têm as mesmas seções (1); `review-notes.md` tem as cinco afirmações (1) e nenhuma senha nem e-mail (1); `data-declarations.md` tem as sete linhas, rastreamento "não" em todas e o link de exclusão (3); `release-checklist.md` tem as 15 etapas, a tabela de promoção, o procedimento de volta atrás e a regra de congelamento (3); nenhum arquivo de `store/` casa com os padrões de segredo do `check_secrets.sh` (1). Os textos de venda são um rascunho para o mantenedor revisar (ponto 4); as capturas de tela não são geradas aqui.

### Verificação

- [x] **Etapa 15 — Análise, testes da unidade e travas locais.** `make codegen`, `flutter analyze` sem avisos novos, os comandos de `unit-test-instructions.md`, depois `make secrets`, `make version-gate` e `make crashlytics-gate`. Mostrar o `git diff` de `ios/Runner/Info.plist` e `ios/Runner.xcodeproj/project.pbxproj` em `code-summary.md`, para provar que só as linhas nomeadas mudaram e que `ios/Flutter/ephemeral/` não mudou. O piso de 60% é checado pelo Build and Test na suíte inteira (`scripts/check_coverage.sh 60`). Registrar o resultado em `code-summary.md`.
- [x] **Etapa 16 — Manifesto de fontes.** Escrever `source-manifest.json` com cada arquivo criado ou mudado nesta unidade, um por um (nada de pasta), só os que o git não ignora: nunca `env/prod.json`, `build/`, `coverage/`, `~/runmind-releases/` nem `~/.runmind/`.

## Rastreio história → etapas

| ID | Etapas |
|---|---|
| AC12.1.1 / FR12.1 (xcprivacy, Data Safety, notas de revisão; sem `client_secret` no binário) | 2, 7, 9, 14 |
| AC12.1.2 / FR12.2 | fora desta unidade: política da web é da U5; com ADR-007 não há dado de Saúde do aparelho; NFR3.5 entra no checklist (14) |
| AC12.1.3 / FR12.3 (rollout por degraus) | 14 (checklist com degraus, critério, fonte e volta atrás); a promoção é da fase de Operação |
| FR12.4 (RevenueCat) | 9 (SDK barrado no binário); sem usuários do Capacitor (ADR-008), nada a desligar |
| ADR-007, NFR3.3 | 3, 5, 6, 9 |
| NFR1.5, NFR1.6 | 4, 10, 11 |
| NFR2.23, NFR2.24, NFR2.25 | 2, 9, 11 |
| NFR2.26, NFR2.27 | 4, 8, 12 |
| NFR3.1, NFR3.2 | 7, 14 |
| NFR3.4, NFR3.5 | 14 |
| NFR5.10 | 2, 11, 13, 15 |
| NFR6.5 | 6, 14 |
| NFR8.5 | 11, 12 |
| NFR4.16, NFR7.1–NFR7.4, NFR8.6, NFR9.9, NFR10.8 | 14 (itens do checklist; feitos pelo mantenedor) |

## Pontos para o usuário decidir

1. **Edições em `ios/` com mudanças suas sem commit.** O `Info.plist` e o `project.pbxproj` têm mudanças suas ainda não commitadas. **Padrão recomendado:** edição pontual de texto, sem regenerar, reordenar nem rodar `pod install`/`flutter build ios`. São três edições. (a) `Runner-prod.entitlements` e `Runner-staging.entitlements`, que não têm mudança sua: sai só o par `com.apple.developer.healthkit`/`com.apple.developer.healthkit.access` e o comentário dele. (b) `Info.plist`: entra só o par `NSPhotoLibraryUsageDescription` antes de `UIApplicationSceneManifest`. (c) `project.pbxproj`, só acréscimos: um `PBXFileReference` e um `PBXBuildFile` para `PrivacyInfo.xcprivacy`; um `PBXVariantGroup` `InfoPlist.strings` com dois `PBXFileReference` (`pt-BR`, `en`) e um `PBXBuildFile`; os dois como filhos do grupo `Runner` e na fase Resources do alvo `Runner`; `pt-BR` em `knownRegions`. Os testes das Etapas 6 e 7 conferem que as suas chaves continuam lá, e o `git diff` vai para o `code-summary.md`. **Alternativa:** o plano cria os arquivos e você os adiciona ao alvo pelo Xcode. Nesse caso os testes de `project.pbxproj` ficam vermelhos até isso ser feito.
2. **Câmera fora do `Info.plist`.** A u8 deixou a câmera fora: só galeria. **Padrão recomendado:** entra só `NSPhotoLibraryUsageDescription`, e o teste barra `NSCameraUsageDescription`. O `image_picker` traz código de câmera, e o App Store Connect pode recusar o envio com ITMS-90683 ("Missing purpose string") por isso. Se acontecer, a chave da câmera entra numa versão de correção, com um texto que diga a verdade. **Alternativa:** pôr a chave da câmera já agora, mesmo sem uso.
3. **Valor do `targetSdk`.** Aqui o pedido desta tarefa dizia "`versionCode` 1000 e `targetSdk` 34", mas o desenho aprovado pede outra coisa. Pelo desenho, `versionCode`/`versionName` passam a vir do `pubspec.yaml` (hoje dá 1000 e "2.0.0") e o `targetSdk` sobe para pelo menos 35. **Padrão recomendado:** `targetSdk = 36`, igual ao `compileSdk`. Pela regra anual do Play, a API 36 deve ser a exigida para atualizações desde 31/ago/2026 [assumption: conferido no Play Console no dia do envio e anotado no checklist]. **Alternativa:** 35, o piso que o desenho já conhecia, com risco de o Play recusar o envio.
4. **Textos de venda das fichas.** **Padrão recomendado:** o plano escreve um rascunho em PT-BR e EN a partir do pitch do produto (coach de corrida com IA, Strava, planos, chat 24/7), dentro dos limites de tamanho das lojas, e você revisa antes do envio. **Alternativa:** deixar as seções vazias, com só os limites e a estrutura, para você escrever.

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
