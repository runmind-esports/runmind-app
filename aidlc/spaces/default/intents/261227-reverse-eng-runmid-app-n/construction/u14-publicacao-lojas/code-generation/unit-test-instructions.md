# Instruções de teste — U14 u14-publicacao-lojas

## Framework e configuração

- Ferramentas:
  - `flutter_test` para os testes Dart de configuração em `test/release/`, que leem arquivos do repositório (manifestos, entitlements, plist, `build.gradle.kts`, `pubspec.yaml`, `Makefile`, `.gitignore` e `store/`) a partir da raiz do pacote;
  - `plutil -convert json -o - <arquivo>` (macOS) chamado por `Process.run` para ler `*.entitlements`, `Info.plist` e `PrivacyInfo.xcprivacy` como JSON. Os arquivos de teste que usam `plutil` levam `@TestOn('mac-os')`;
  - `sh` para os quatro scripts de teste de shell: `scripts/test_scan_binary.sh`, `scripts/test_check_secrets.sh`, `scripts/test_check_badging.sh` e `scripts/test_release_build.sh`. Cada um monta o que precisa numa pasta de `mktemp -d`, apaga a pasta no fim (`trap`), imprime `ok`/`FAIL` por caso e sai com 1 se algum caso falhar.
- Ferramentas do sistema usadas pelos testes: `zip`, `unzip`, `strings`, `plutil`, `git` (todas do macOS ou das Command Line Tools). `bundletool`, `aapt2` e `codesign` reais **não** são usados nos testes: entram dublês por `BUNDLETOOL` e `CODESIGN`, e saídas do `aapt2` escritas no próprio teste.
- Nenhum pacote novo de teste. O único pacote novo da unidade é `sentry_dart_plugin` (dev), que não é usado pelos testes.
- Nenhum teste faz build real, cria tag, faz commit ou fala com as lojas, o Sentry ou o Google Cloud.
- Antes de rodar, no `runmind-app-flutter`:

```bash
cd ../runmind-app-flutter && flutter pub get && make codegen
```

## Como rodar só os testes da U14

Rode a partir da raiz do workspace (`runmid-app`), exatamente como está escrito.

**Prontidão do runner.** Etapa 1 do plano, antes do primeiro teste escrito antes:

```bash
cd ../runmind-app-flutter && flutter test test/core/runner_ready_test.dart
```

**Testes Dart de configuração da U14.**

```bash
cd ../runmind-app-flutter && flutter test test/release
```

**Testes dos scripts.** Cada comando à parte, para uma falha não esconder as outras:

```bash
cd ../runmind-app-flutter && sh scripts/test_scan_binary.sh
```

```bash
cd ../runmind-app-flutter && sh scripts/test_check_secrets.sh
```

```bash
cd ../runmind-app-flutter && sh scripts/test_check_badging.sh
```

```bash
cd ../runmind-app-flutter && sh scripts/test_release_build.sh
```

**Durante cada passo RED/GREEN.** O mesmo comando, só com o arquivo da etapa, por exemplo:

```bash
cd ../runmind-app-flutter && flutter test test/release/entitlements_test.dart
```

**Travas locais que a unidade mexe** (rodadas na Etapa 15; não substituem os testes acima):

```bash
cd ../runmind-app-flutter && make secrets && make version-gate && make crashlytics-gate
```

## Metas de cobertura

- Piso do time: 60% das linhas (`team.md`). Ele é medido pelo Build and Test na suíte inteira do app montado, com `scripts/check_coverage.sh 60`. A U14 não acrescenta código em `lib/`, então não muda esse número, e um run só com `test/release` não julga o piso.
- Os scripts de shell não têm ferramenta de cobertura de linhas. A meta própria da unidade é por regra: cada padrão de segredo, cada permissão de Saúde, cada checagem de chave do `env`, cada campo do `aapt2` e cada recusa do `release_build.sh` tem um caso que falha e um que passa (security-design: "Teste do próprio script").
- Nenhum limite é baixado para um passo passar.

## Dublês e simulações

- **AAB e IPA falsos:** montados com `zip` dentro de cada caso de `test_scan_binary.sh`. Layout do AAB: `base/lib/arm64-v8a/libapp.so`, `base/manifest/AndroidManifest.xml`. Layout do IPA: `Payload/Runner.app/Frameworks/App.framework/App`, `Payload/Runner.app/Runner`, `Payload/Runner.app/Info.plist`. O caso de arquivo aninhado põe um `.apk` dentro de um `.zip` dentro do AAB.
- **Segredos plantados:** só valores falsos e óbvios, montados no próprio teste a partir de pedaços (por exemplo `"sk_""live_"` + `FAKEFAKEFAKE…`), para o `check_secrets.sh` não achar o texto completo no repositório. O caso UTF-16 grava o texto com `iconv -t UTF-16LE`. A saída do script é conferida para **não** conter o valor plantado.
- **Lista de valores reais:** `SECRET_VALUES_FILE` aponta para um arquivo temporário com valores falsos. O `~/.runmind/secret-values.txt` real nunca é lido pelos testes.
- **`env`:** `ENV_FILE` e `ENV_EXAMPLE_FILE` apontam para JSONs temporários. O `env/prod.json` real nunca é lido.
- **`bundletool` e `codesign`:** `BUNDLETOOL` e `CODESIGN` apontam para scripts dublês que imprimem um manifesto ou um plist de entitlements escrito pelo caso.
- **`aapt2`:** saídas de `aapt2 dump badging` escritas no teste (`package: name='com.br.runmind.app' versionCode='1000' versionName='2.0.0'`, `minSdkVersion:'28'`, `targetSdkVersion:'36'`), com `REQUIRED_TARGET_SDK` posto pelo caso.
- **Repositórios git temporários:** `test_check_secrets.sh` e `test_release_build.sh` fazem `git init` em `mktemp -d`, copiam o script testado e criam commits e tags lá. O repositório do app nunca recebe commit nem tag.
- **Variáveis sensíveis:** `test_release_build.sh` põe valores falsos em `KEYSTORE_PASSWORD`, `KEY_PASSWORD` e `SENTRY_AUTH_TOKEN` e confere que nenhum aparece na saída de `--dry-run`.

## Dados de teste

- Os testes Dart leem os arquivos reais do repositório. Eles não têm fixture própria.
- Os testes de shell criam tudo em pastas temporárias e apagam no fim. Nenhum arquivo de fixture é versionado.
- Nenhum dado real de corredor, nenhuma credencial e nenhum valor de segredo real.
