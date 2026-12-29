# Resumo do código — U14 u14-publicacao-lojas

Repositório: `runmind-app-flutter` (em `main`, sem commit, sem tag, sem envio
às lojas, sem build iOS nem Android). Backend intocado. As 16 etapas do plano
aprovado foram feitas na ordem, com os padrões dos "Pontos para o usuário
decidir" (1 a 4).

## O que foi entregue

| Peça | Arquivos |
|---|---|
| HealthKit fora (ADR-007, NFR3.3) | `ios/Runner/Runner-{prod,staging}.entitlements`: saem `com.apple.developer.healthkit`, `.access` e o comentário |
| Versão e `targetSdk` (NFR1.5, NFR1.6) | `android/app/build.gradle.kts`: `versionCode = flutter.versionCode`, `versionName = flutter.versionName` (1000 / 2.0.0 do `pubspec.yaml`), `targetSdk = 36` (= `compileSdk`), `minSdk = 28`; comentário "(23 / 34)" reescrito |
| Galeria PT-BR/EN (NFR6.5) | `ios/Runner/Info.plist` (só `NSPhotoLibraryUsageDescription`), `ios/Runner/{pt-BR,en}.lproj/InfoPlist.strings`; sem chave de câmera |
| Manifesto de privacidade (NFR3.1, NFR3.2) | `ios/Runner/PrivacyInfo.xcprivacy` (9 tipos, sem rastreamento, `UserDefaults`/`CA92.1`) = coluna xcprivacy de `store/data-declarations.md` |
| Chaves fora do git (NFR2.26, NFR2.27) | `scripts/check_secrets.sh` (regra nova `git ls-files` para `*.jks`, `*.keystore`, `*.p12`, `*.p8`, `*.mobileprovision`, `sentry.properties`); `.gitignore` (`android/app/keystore/`, `sentry.properties`) |
| Busca no binário (NFR2.23–NFR2.25, NFR3.3) | `scripts/scan_binary.sh` |
| Conferência do Android | `scripts/check_badging.sh` |
| Build da tag (NFR5.10, NFR8.5) | `scripts/release_build.sh` (`--dry-run`; artefatos em `~/runmind-releases/<tag>/`) |
| Símbolos ao Sentry | `pubspec.yaml`: `sentry_dart_plugin: 3.9.0` (dev, exata; última no pub.dev em 28/dez/2026, sem dependência de `sentry_flutter`) e bloco `sentry:` com `upload_debug_symbols: true`, sem `auth_token`; `pubspec.lock` atualizado por `flutter pub get` |
| Alvos do `Makefile` | `release-check` (codegen, check, secrets, version-gate, crashlytics-gate, `test_scan_binary.sh`, `test_check_secrets.sh`), `scan-binary`, `release-build`, documentados no cabeçalho |
| Pasta `store/` (rascunho para revisão, ponto 4) | `listing/pt-BR/listing.md`, `listing/en-US/listing.md`, `review-notes.md`, `data-declarations.md`, `release-checklist.md` |

## Testes (escritos antes, falhando, depois passando)

| Etapa | Teste | RED registrado | GREEN |
|---|---|---|---|
| 2 | `scripts/test_scan_binary.sh` (2) + `release_skeleton_test.dart` (1) | `scan_binary.sh: No such file or directory` (2 FAIL); `+0 -1` | 2 ok; `+1`; `make release-check` de ponta a ponta |
| 3 | `entitlements_test.dart` (4) | `+2 -2` | `+4` |
| 4 | `android_build_test.dart` (6) | `+2 -4` | `+6` |
| 5 | `android_manifest_test.dart` (3) | trava: já passava (`+3`), como previsto no plano | `+3` |
| 6 | `ios_info_plist_test.dart` (6) | `+2 -4` | `+6` |
| 7 | `privacy_manifest_test.dart` (8) | `+0 -8` | `+8` |
| 8 | `scripts/test_check_secrets.sh` (7) + `repo_hygiene_test.dart` (2) | 6 FAIL (exit 0, want 1); `+0 -2` | 7 ok; `+2` |
| 9 | `scripts/test_scan_binary.sh` (+11, 13 no total) | 10 FAIL (o caso do IPA já passava com o esqueleto) | 13 ok |
| 10 | `scripts/test_check_badging.sh` (5) | 5 FAIL (exit 127) | 5 ok |
| 11 | `scripts/test_release_build.sh` (6) | 6 FAIL (exit 127) | 6 ok |
| 12 | `release_tooling_test.dart` (3) | `+1 -2` | `+3` |
| 13 | `release_tooling_test.dart` (+2) | `+3 -2` | `+5` |
| 14 | `store_docs_test.dart` (12, teste depois) | — | `+12` |

Total da unidade: **47 testes Dart** em `test/release/` e **31 casos** de shell.

## Verificação (Etapa 15)

| Comando | Resultado |
|---|---|
| `make codegen` | ok |
| `flutter analyze` | `No issues found!` |
| `flutter test test/release` | `+47: All tests passed!` |
| `sh scripts/test_scan_binary.sh` | `all cases passed` (13) |
| `sh scripts/test_check_secrets.sh` | `all cases passed` (7) |
| `sh scripts/test_check_badging.sh` | `all cases passed` (5) |
| `sh scripts/test_release_build.sh` | `all cases passed` (6) |
| `make secrets && make version-gate && make crashlytics-gate` | `OK: no secrets found in tracked files` · `OK: build number 1000 > 6` · `OK: no firebase_crashlytics references` |
| `flutter test --coverage` (suíte inteira, por último) | `+1052: All tests passed!` |
| `./scripts/check_coverage.sh 60` | `Line coverage: 92.89% (6728 of 7243 lines; floor 60%)` · `OK: coverage floor met` |

## Edições em `ios/` (ponto 1) e preservação das mudanças do usuário

Nenhum `pod install`, `flutter build ios`, `xcodebuild` ou regeneração.
Só `Edit` pontual nos arquivos existentes; arquivos novos com `Write`.
`ios/Flutter/ephemeral/`, `ios/Podfile`, `ios/Podfile.lock`,
`ios/Flutter/AppFrameworkInfo.plist`, `ios/Runner/AppDelegate.swift`,
`prod.xcscheme`, `swiftpm/` e `ios/Flutter/*.xcconfig` não foram tocados.

`git diff --stat ios/` antes da unidade e depois:

```
antes                                              depois
ios/Flutter/AppFrameworkInfo.plist     |  2 -      |  2 -        (igual)
ios/Podfile.lock                       | 63 +---   | 63 +---     (igual)
ios/Runner.xcodeproj/project.pbxproj   | 42 ++--   | 61 ++--     (+19 linhas da U14)
.../xcschemes/prod.xcscheme            | 18 +++    | 18 +++      (igual)
ios/Runner/AppDelegate.swift           |  7 ++-    |  7 ++-      (igual)
ios/Runner/Info.plist                  | 60 ++--   | 62 ++--     (+2 linhas da U14)
ios/Runner/Runner-prod.entitlements    |  —        |  7 -        (U14)
ios/Runner/Runner-staging.entitlements |  —        |  7 -        (U14)
```

Linhas da U14 no `git diff ios/Runner/Info.plist` (o resto do diff é do
usuário e continua igual):

```diff
+	<key>NSPhotoLibraryUsageDescription</key>
+	<string>O RunMind usa suas fotos só quando você escolhe uma imagem para enviar ao coach no chat.</string>
```

Linhas da U14 no `git diff ios/Runner.xcodeproj/project.pbxproj` (só
acréscimos; IDs novos `D14A000…2E8F000100A1B2C3`, sem colisão):

```diff
+		D14A00022E8F000100A1B2C3 /* PrivacyInfo.xcprivacy in Resources */ = {isa = PBXBuildFile; fileRef = D14A00012E8F000100A1B2C3 /* PrivacyInfo.xcprivacy */; };
+		D14A00062E8F000100A1B2C3 /* InfoPlist.strings in Resources */ = {isa = PBXBuildFile; fileRef = D14A00032E8F000100A1B2C3 /* InfoPlist.strings */; };
+		D14A00012E8F000100A1B2C3 /* PrivacyInfo.xcprivacy */ = {isa = PBXFileReference; lastKnownFileType = text.xml; path = PrivacyInfo.xcprivacy; sourceTree = "<group>"; };
+		D14A00042E8F000100A1B2C3 /* pt-BR */ = {isa = PBXFileReference; lastKnownFileType = text.plist.strings; name = "pt-BR"; path = "pt-BR.lproj/InfoPlist.strings"; sourceTree = "<group>"; };
+		D14A00052E8F000100A1B2C3 /* en */ = {isa = PBXFileReference; lastKnownFileType = text.plist.strings; name = en; path = en.lproj/InfoPlist.strings; sourceTree = "<group>"; };
+				D14A00032E8F000100A1B2C3 /* InfoPlist.strings */,          (grupo Runner)
+				D14A00012E8F000100A1B2C3 /* PrivacyInfo.xcprivacy */,      (grupo Runner)
+				"pt-BR",                                                   (knownRegions)
+				D14A00062E8F000100A1B2C3 /* InfoPlist.strings in Resources */,      (Resources do Runner)
+				D14A00022E8F000100A1B2C3 /* PrivacyInfo.xcprivacy in Resources */,  (Resources do Runner)
+		D14A00032E8F000100A1B2C3 /* InfoPlist.strings */ = {
+			isa = PBXVariantGroup;
+			children = (
+				D14A00042E8F000100A1B2C3 /* pt-BR */,
+				D14A00052E8F000100A1B2C3 /* en */,
+			);
+			name = InfoPlist.strings;
+			sourceTree = "<group>";
+		};
```

Entitlements (os dois arquivos, sem mudança do usuário): saem só as 7 linhas
do bloco HealthKit (comentário, `com.apple.developer.healthkit`/`<true/>`,
`com.apple.developer.healthkit.access`/`<array/>` e a linha em branco).

Provas de preservação: `plutil -lint` ok em `project.pbxproj`, `Info.plist`,
`PrivacyInfo.xcprivacy` e nos dois `.strings`; o teste
"the maintainer's keys are still in Info.plist" confere `CFBundleURLTypes`
(`runmind`), `FlutterDeepLinkingEnabled` falso e `UIApplicationSceneManifest`;
as linhas removidas do diff do `Info.plist` e do `pbxproj` são as mesmas do
usuário antes da U14 (os totais de remoção não mudaram).

## Desvios e observações

- **`strings -el` no macOS:** o `strings` do Xcode não tem `-e`. O
  `scan_binary.sh` usa `strings -el` quando existe (GNU binutils) e, se não,
  decodifica o binário como UTF-16LE com `iconv -c` nos dois alinhamentos de
  byte. Mesmo efeito, sem dependência nova; o caso UTF-16 do teste passa com o
  caminho do macOS.
- **Comentário no `build.gradle.kts`:** a frase "Capacitor's versionCode = 6"
  virou "Capacitor's production build number, 6", porque o teste que barra
  `versionCode = <número>` fixo casava com o comentário.
- **`store/data-declarations.md`** foi criado na Etapa 7 (o teste da tabela
  única precisa dele) e completado na Etapa 14.
- **Risco a acompanhar no primeiro build real:** o padrão
  `BEGIN [A-Z ]*PRIVATE KEY` e o nome `RevenueCat` são procurados em todo o
  binário; se algum SDK legítimo trouxer esse texto literal, o scanner para e
  o caso vai para o checklist (não foi possível conferir sem build real).
- **ITMS-90683 (ponto 2):** sem `NSCameraUsageDescription`; se a Apple recusar
  pelo código de câmera do `image_picker`, a chave entra numa correção (item
  no `release-checklist.md`).
- **Fora desta unidade, com o mantenedor:** tag, build real, `PrivacyInfo`
  no relatório do Xcode, consoles, capturas de tela, revisão dos textos de
  venda e a promoção.
