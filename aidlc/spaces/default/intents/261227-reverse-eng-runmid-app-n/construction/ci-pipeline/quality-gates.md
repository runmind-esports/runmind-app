# Quality gates — RunMind

Cada gate abaixo bloqueia a promoção quando falha. A coluna "B&T" liga o gate
ao comando que o Build and Test executou e registrou em
`construction/build-and-test/test-results.md`, para mostrar que o pipeline
impõe os mesmos comandos. Pular um gate é incidente, não atalho.

## 1. App Flutter (local, `make release-build` → `make release-check`)

| # | Gate | Comando | Limite | Onde roda | B&T |
|---|---|---|---|---|---|
| F-G1 | Código gerado em dia | `make codegen` | exit 0; a árvore continua limpa (senão F-G9 recusa) | `release-check` | F1 |
| F-G2 | Análise estática | `flutter analyze` (`very_good_analysis` estrito + `riverpod_lint`) | 0 issues | `release-check` → `check` | F2 |
| F-G3 | Testes | `flutter test --coverage` | 0 falhas | `release-check` → `check` | F3 |
| F-G4 | Cobertura de linhas | `./scripts/check_coverage.sh 60` | ≥ 60% (piso do time, `team.md`) | `release-check` → `check` | F4 (92,89%) |
| F-G5 | Segredos no repositório | `make secrets` | nenhum achado | `release-check` | F5 |
| F-G6 | Número de build | `make version-gate` | build > produção do Capacitor (6) | `release-check` | F6 |
| F-G7 | SDKs proibidos | `make crashlytics-gate` | nenhuma referência a `firebase_crashlytics` | `release-check` | F7 |
| F-G8 | Testes dos scripts | `sh scripts/test_scan_binary.sh`, `test_check_secrets.sh`, `test_release_build.sh` | todos `ok` | `release-check` | F9, F10, F11 |
| F-G9 | Origem da tag | `scripts/release_build.sh`: branch `main`, tag no `HEAD`, `git status --porcelain` vazio, tag igual ao `version:` do `pubspec.yaml` | qualquer divergência dá exit 1 | `release-build` (também em `--dry-run`) | F10 (agora 9 casos) |
| F-G10 | Binário | `scan_binary.sh` (segredos, SDKs proibidos, permissões de Saúde) e `check_badging.sh` (versão, `minSdk` 28, `targetSdk` do dia) | nenhum achado | `release-build` | F8, F11 (com binários falsos) |
| F-G11 | Aparelho real | rodada única do `release-checklist.md` (etapas 12 a 14, inclusive o `flutter drive` de rolagem da u8) | todos os itens verdes | manual, antes do envio | não executado (depende do aparelho) |

Saída de rede: o único passo do `release-build` que fala com a rede é o
upload de símbolos ao Sentry (etapa 11). O envio às lojas é manual.

`F8` (`test_check_badging.sh`) ficou fora do `release-check`, como já estava.
O `check_badging.sh` real roda no `release-build`.

## 2. `runmid-api` (GitHub Actions, `ci.yml`)

| # | Gate | Comando | Limite | Job | B&T |
|---|---|---|---|---|---|
| A-G1 | Vet | `go vet ./...` | exit 0 | `lint` | G2 |
| A-G2 | Build | `go build ./...` | exit 0 | `lint` | G1 |
| A-G3 | Testes com Postgres e race | `go test -v -race ./...` com `TEST_DATABASE_URL` (serviço `postgres:16-alpine`) | 0 falhas; os 12 testes de Postgres deixam de ser pulados | `test` | G3, G7, G8 |
| A-G4 | Cobertura u3 | `go test -coverprofile ./internal/appleauth/...` + `go tool cover -func` | total ≥ 80% | `test` | G5 (89,4%) |
| A-G5 | Cobertura u4 | `go test -coverprofile ./internal/storepurchase/...` + `go tool cover -func` | total ≥ 80% | `test` | G6 (80,8% sem banco) |
| A-G6 | Deploy só com gates verdes | `deploy` tem `needs: [lint, test]` e só roda em push para `main` | — | `deploy` | — |

Fora do CI de propósito: o teste de carga da Apple (G9, `//go:build load`) e
o teste de carga das compras da u4, que nunca foi escrito e foi aceito como
pendência no Build and Test.

## 3. Web `runmid-app`

| # | Gate | Comando | Limite | Caminho | B&T |
|---|---|---|---|---|---|
| W-G1 | Lint | `npm run lint` | 0 erros (avisos não bloqueiam) | `deploy.yml`, antes do build da imagem | W1 |
| W-G2 | Build | `docker build` (roda `next build`) | exit 0 | os dois caminhos | W2 |
| W-G3 | Smoke `/.well-known` | GET `https://runmind.com.br/.well-known/apple-app-site-association` e `/.well-known/assetlinks.json` | 200, `Content-Type: application/json`, corpo JSON válido; até 5 tentativas | `deploy.yml`, depois do deploy | W3b (local); itens 8 e 9 do UAT da u5 |
| W-G4 | Smoke manual | `bash scripts/uat-well-known.sh https://runmind.com.br` | todos PASS | `cloudbuild.yaml` / `scripts/deploy.sh prod`, à mão | W3a/W3b |

O caminho manual continua sem lint, por decisão do time (`team.md`, Code
Style). O W-G3 roda depois do deploy, então ele não impede a revisão nova de
entrar no ar. Ele só sinaliza a regressão, e a correção está em
`ci-config.md`, seção 6.

## 4. Gates de processo

| # | Gate | Como se aplica |
|---|---|---|
| P-G1 | Congelamento do backend no rollout | "Abrir janela" / "Fechar janela" no `release-checklist.md`; nenhum push em `main` de `runmid-api`, `cara-cracha`, `chat-agent`, `backoffice` na janela (Q5 A, `project.md` Forbidden) |
| P-G2 | Client ID do Strava único | 165299 no `cloudbuild.yaml`, no `scripts/deploy.sh` e na variável `NEXT_PUBLIC_STRAVA_CLIENT_ID` do GitHub (esta última você confere; Q4) |
| P-G3 | Variáveis do `/.well-known` presentes | `gcloud run services update ... --update-env-vars` antes do próximo push da web (Q3); o W-G3 mostra quando faltar |

## Não verificados (herdados do Build and Test)

- Teste de carga da u4 (`/verify` a 10/s, webhooks a 20/s): pendência
  aceita.
- Itens que dependem de aparelho, do binário real ou de produção (F-G10 com
  binário real, F-G11, W-G3 contra o domínio): ficam no checklist antes das
  lojas e no primeiro deploy com as variáveis configuradas.
- A-G3/A-G5 com Postgres: verificados localmente no Build and Test (G7, G8);
  a primeira execução no runner do GitHub acontece no próximo push do
  `runmid-api`.

## Sources

- `construction/build-and-test/test-results.md` e
  `construction/build-and-test/build-and-test-summary.md`.
- `construction/u3-api-apple`, `u4-api-compras`, `u5-web-associacao` e
  `u14-publicacao-lojas`, arquivos `code-generation/code-summary.md`.
- `ci-pipeline-questions.md` (Q1 a Q5); `ci-config.md`.
