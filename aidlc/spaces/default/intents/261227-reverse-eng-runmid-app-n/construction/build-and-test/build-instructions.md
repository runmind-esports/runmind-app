# Instruções de build — intent `261227-reverse-eng-runmid-app-n`

Esta intent toca três repositórios irmãos. Os caminhos abaixo partem de `/Users/douglas.mesquita/Documents/runmid/`.

| Repositório | Unidades | Papel |
|---|---|---|
| `runmind-app-flutter` | u1, u2, u6, u7, u8, u9, u10, u12, u13, u14 (u11 adiada) | app Flutter novo (iOS e Android) |
| `runmid-api` | u3 (Sign in with Apple), u4 (compras nativas) | as duas únicas mudanças de backend permitidas |
| `runmid-app` | u5 (`/.well-known` para App Links e Universal Links) | web Next.js |

## 1. Pré-requisitos

| Ferramenta | Versão usada nesta rodada (28/dez/2026) |
|---|---|
| Flutter | 3.50.0, canal stable, com o `dart` do próprio Flutter (`make flutter-doctor` avisa se o `dart` do PATH for outro) |
| Go | 1.26.0 darwin/arm64 |
| Node.js | 25.6.0 localmente; a imagem de produção usa `node:20-alpine` |
| Postgres local | só para os testes de integração da u3 e da u4 (socket `/tmp:5432`) |
| Xcode / CocoaPods | só no build iOS de release, fora desta etapa (não rodar `pod install` nem build iOS aqui) |

## 2. App Flutter (`runmind-app-flutter`)

### Ambiente

- Os sabores são `staging` (`com.br.runmind.app.staging`) e `prod` (`com.br.runmind.app`).
- A configuração entra por `--dart-define-from-file=env/<sabor>.json`. Esses arquivos não são versionados, e o `make secrets` falha se algum entrar no git. O `BuildConfig` exige `https://` e falha nomeando a chave que falta.
- Os segredos do release (`KEYSTORE_PASSWORD`, `KEY_PASSWORD`, `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT`) vêm só do ambiente.

### Comandos (na ordem do `store/release-checklist.md`, etapas 1 a 6)

```bash
cd runmind-app-flutter
flutter pub get
make codegen                 # flutter gen-l10n + build_runner (freezed, json_serializable, riverpod_generator)
flutter analyze              # very_good_analysis estrito + riverpod_lint
flutter test --coverage      # suíte completa (unit, widget, golden, integração em VM)
./scripts/check_coverage.sh 60   # piso do time: 60% das linhas (team.md)
make secrets                 # nada de segredo nem env/*.json real versionado
make version-gate            # build do pubspec > 6 (acima do app Capacitor)
make crashlytics-gate        # firebase_crashlytics proibido
sh scripts/test_check_badging.sh
sh scripts/test_check_secrets.sh
sh scripts/test_release_build.sh
sh scripts/test_scan_binary.sh
```

`make release-check` roda as etapas 1 a 6 juntas. `make check` faz analyze, testes com cobertura e o piso.

### Build de release (fora desta etapa, feito pelo mantenedor)

- `make release-build TAG=vX.Y.Z+N` builda AAB e IPA a partir da tag, roda `scan_binary.sh` e `check_badging.sh` e envia os símbolos ao Sentry. `DRY_RUN=1` só imprime os comandos.
- `make scan-binary AAB=<aab> IPA=<ipa>` faz a busca no binário real.

## 3. Backend (`runmid-api`)

```bash
cd runmid-api
go build ./...
go vet ./...
go test ./...                                   # sem banco: os testes de Postgres se pulam
go test -cover ./internal/appleauth/... ./internal/storepurchase/...
```

### Integração com Postgres (u3 e u4)

Os testes leem só `TEST_DATABASE_URL`, nunca `DATABASE_URL`, para não alcançar o Neon de produção. Cada execução cria um schema descartável e o apaga no fim. Nesta rodada usei um banco local temporário, criado e apagado em seguida:

```bash
createdb -h /tmp runmid_bt_tmp
export TEST_DATABASE_URL="postgres:///runmid_bt_tmp?host=/tmp&sslmode=disable"
go test ./internal/shared/adapters/... -run 'Apple|LowerEmail' -count=1
go test ./internal/storepurchase/... -run 'Ownership|Concurrent' -count=1 -race
bash scripts/load_apple_auth.sh          # carga da u3 (build tag `load`), 20/s por 30 s
dropdb -h /tmp runmid_bt_tmp
```

### Ambiente de produção (referência, sem deploy aqui)

- As credenciais das lojas e da Apple entram pelo alvo `deploy-with-secrets` do `Makefile`. A lista de `--set-secrets` é fechada e já inclui `DATABASE_URL_DIRECT` e os `APPLE_*`.
- Com qualquer credencial de loja ausente, o serviço para no arranque (`logger.Fatal`, achado u4 R-01).
- Durante a janela de rollout nas lojas, o backend fica congelado (`project.md`, Forbidden).

## 4. Web (`runmid-app`)

```bash
npm ci
npm run lint
npm run build          # output standalone; /well-known/aasa e /well-known/assetlinks saem como rotas dinâmicas (ƒ)
```

### UAT local do `/.well-known` (u5)

As rotas leem `APPLE_TEAM_ID`, `ANDROID_CERT_SHA256_PROD` e `ANDROID_CERT_SHA256_STAGING` em tempo de execução. Sem essas variáveis, devolvem 404 de propósito. Para o UAT local, use valores fictícios bem formados:

```bash
APPLE_TEAM_ID=ABCDE12345 \
ANDROID_CERT_SHA256_PROD=AB:AB:...(32 pares) \
ANDROID_CERT_SHA256_STAGING=CD:CD:...(32 pares) \
npx next start -p 3100 &
bash scripts/uat-well-known.sh http://localhost:3100
```

Depois do deploy, o mantenedor roda `bash scripts/uat-well-known.sh https://runmind.com.br`, que cobre os itens 8 (CDN da Apple) e 9 (Digital Asset Links do Google).

## 5. Verificação do build

| Verificação | Sinal de sucesso |
|---|---|
| Flutter codegen | `Built with build_runner ... wrote 0 outputs` com a árvore já gerada, ou só arquivos `*.g.dart`/`*.freezed.dart`/l10n alterados |
| Flutter analyze | `No issues found!` |
| Flutter testes | `All tests passed!` |
| Piso | `OK: coverage floor met` |
| Go | `go build`/`go vet` sem saída e exit 0; `go test` só com `ok` |
| Web | `npm run build` lista as rotas sem erro; lint só com avisos `no-img-element` antigos |

## 6. Problemas comuns

| Sintoma | Causa | Correção |
|---|---|---|
| UAT do `/.well-known` com 4 FAIL (itens 1, 2, 3 e 7) | servidor subiu sem `APPLE_TEAM_ID`/SHA-256 | subir com os valores fictícios acima; esse é o comportamento seguro esperado (u5, prova negativa) |
| Testes de Postgres aparecem como `SKIP` | `TEST_DATABASE_URL` ausente | exportar a URL de um banco descartável (seção 3) |
| `dart` com versão diferente da do Flutter | `dart` do sistema no PATH | `make flutter-doctor`; usar `flutter exec dart` |
| `build_runner` com conflito de saída | arquivos gerados antigos | `make codegen` já passa `--delete-conflicting-outputs` |
| `scan_binary.sh` para sozinho | `~/.runmind/secret-values.txt` ausente ou vazio | criar a lista de valores reais (fora do repositório) |
| `gcloud` falha no Python | ambiente local | `CLOUDSDK_PYTHON=python3.14` |
