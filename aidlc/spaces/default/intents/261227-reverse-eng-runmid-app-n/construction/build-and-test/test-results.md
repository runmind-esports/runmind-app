# Resultados de build e teste — 28/dez/2026

Rodada executada nesta etapa, sem commit, push, deploy, build iOS, `pod install` nem envio às lojas. Nenhum código de produção foi alterado. As saídas completas ficaram em `/private/tmp/claude-501/s/328537689839/scratchpad/bt/*.log`, uma pasta temporária desta sessão. Abaixo está o resumo de cada comando.

## 1. App Flutter (`runmind-app-flutter`, HEAD `fb399b7` + 157 arquivos sem commit das unidades)

| # | Comando | Exit | Resultado |
|---|---|---|---|
| F1 | `make codegen` | 0 | `Built with build_runner/aot in 4s; wrote 0 outputs` (1058 entradas, todas já em dia) |
| F2 | `flutter analyze` | 0 | `No issues found! (ran in 2.9s)` |
| F3 | `flutter test --coverage` | 0 | `+1052: All tests passed!` em 1 min 49 s: **1052 passaram, 0 falharam, 0 pulados** |
| F4 | `./scripts/check_coverage.sh 60` | 0 | `Line coverage: 92.89% (6728 of 7243 lines; floor 60%)` e `OK: coverage floor met` |
| F5 | `make secrets` | 0 | `OK: no secrets found in tracked files` |
| F6 | `make version-gate` | 0 | `OK: build number 1000 > 6` |
| F7 | `make crashlytics-gate` | 0 | `OK: no firebase_crashlytics references` |
| F8 | `sh scripts/test_check_badging.sh` | 0 | 5 `ok`, 0 `not ok` |
| F9 | `sh scripts/test_check_secrets.sh` | 0 | 7 `ok`, 0 `not ok` |
| F10 | `sh scripts/test_release_build.sh` | 0 | 6 `ok`, 0 `not ok` (dry-run, sem build real) |
| F11 | `sh scripts/test_scan_binary.sh` | 0 | 13 `ok`, 0 `not ok` (binários falsos) |

**Deduplicação dos comandos das unidades:** os `unit-test-instructions.md` de u1, u2, u6, u7, u8, u9, u10, u12, u13 e u14 trazem comandos `flutter test [--coverage] <pastas>` que são subconjuntos de `test/`. Isso inclui `test/release`, `test/core/runner_ready_test.dart` e `test/integration/*`. A suíte completa F3 executa cada um desses arquivos uma vez, então eles não foram rodados de novo. `make codegen`, `make secrets`, `make version-gate`, `make crashlytics-gate` e os quatro `scripts/test_*.sh` foram rodados uma vez cada (F1, F5 a F11).

**Não executado aqui:** `flutter drive --profile --flavor prod --target=integration_test/conversation_list_scroll_perf_test.dart` (u8, NFR9.2). Ele exige um aparelho físico em modo profile e fica para a rodada única em aparelho (ver `performance-test-instructions.md`).

## 2. Backend (`runmid-api`)

| # | Comando | Exit | Resultado |
|---|---|---|---|
| G1 | `go build ./...` | 0 | sem saída |
| G2 | `go vet ./...` | 0 | sem saída |
| G3 | `go test ./...` (sem banco) | 0 | 37 pacotes `ok`, nenhum `FAIL`; em `-v`: 648 `PASS` e 12 `SKIP` (testes de Postgres sem `TEST_DATABASE_URL`) |
| G4 | `go test -cover ./internal/appleauth/... ./internal/storepurchase/...` | 0 | appleauth/usecases 88,8%; storepurchase adapters 79,5%, domain 84,7%, usecases 84,8% |
| G5 | `go test -coverprofile ./internal/appleauth/...` + `go tool cover -func` | 0 | **total 89,4%** (meta da u3: ≥ 80%) |
| G6 | `go test -coverprofile ./internal/storepurchase/...` + `go tool cover -func` | 0 | **total 80,8%** sem banco (meta da u4: ≥ 80%) |
| G7 | `TEST_DATABASE_URL=… go test ./internal/shared/adapters/... -run 'Apple\|LowerEmail' -count=1` | 0 | 3 PASS: `TestAppleMigration_CreatesColumnAndValidIndexes_Idempotent`, `TestAppleLowerEmailIndex_FindByEmailCIIsCaseInsensitive`, `TestAppleRace_SameNewSubCreatesOneAccount`; 0 SKIP |
| G8 | `TEST_DATABASE_URL=… go test ./internal/storepurchase/... -run 'Ownership\|Concurrent' -count=1 -race` | 0 | 15 PASS, 0 SKIP, sem data race: 4 `TestConcurrentOwnership_*` (advisory lock, sem deadlock com `linkedPurchaseToken`), 2 `TestOwnership_*`, 3 `TestOwnershipTier_*` e mais 6 em domain/usecases |
| G9 | `TEST_DATABASE_URL=… bash scripts/load_apple_auth.sh` (u3, NFR9.6) | 0 | `requests=600 non200=0 p50=3.29ms p95=5.56ms max=30.2ms keys_fetches=1` a 20/s por 30 s (meta: p95 ≤ 300 ms) |

O Postgres usado nos itens G7 a G9 foi o local (`/tmp:5432`), com bancos temporários `runmid_bt_tmp` e `runmid_bt_tmp2`, criados para esta rodada e apagados com `dropdb` no fim. Os testes ainda trabalham em schemas descartáveis dentro deles.

Com G8, fica fechado o achado u4 R-02: os testes de concorrência da posse, que tinham sido pulados na revisão, agora rodaram e passaram.

## 3. Web (`runmid-app`)

| # | Comando | Exit | Resultado |
|---|---|---|---|
| W1 | `npm run lint` | 0 | só avisos antigos: 6 `@next/next/no-img-element`, nenhum erro |
| W2 | `npm run build` | 0 | build ok; `ƒ /well-known/aasa` e `ƒ /well-known/assetlinks` como rotas dinâmicas |
| W3a | `npx next start -p 3100` sem variáveis + `bash scripts/uat-well-known.sh http://localhost:3100` | 1 | 3 PASS, **4 FAIL** (itens 1, 2, 3 e 7: AASA/assetlinks 404), 2 SKIP |
| W3b | o mesmo, com `APPLE_TEAM_ID=ABCDE12345` e SHA-256 fictícios bem formados | 0 | **7 PASS, 0 FAIL, 2 SKIP** (8 e 9 só depois do deploy) |

**Diagnóstico de W3a (correção dentro da etapa, tentativa 1 de 2):** a falha era de ambiente, não de código. O `unit-test-instructions.md` da u5 manda subir o servidor com Team ID e SHA-256 fictícios vindos do ambiente. Sem esses valores, as rotas devolvem 404 `no-store`, que é o comportamento seguro projetado (a "prova negativa" da rodada 2 da u5). Com o ambiente certo, W3b passou. Nenhum arquivo foi alterado. Os itens 8 e 9 dependem do deploy e ficam com o mantenedor.

## 4. Totais

| Base | Total | Passou | Falhou | Pulado |
|---|---|---|---|---|
| Flutter (`flutter test`) | 1052 | 1052 | 0 | 0 |
| Flutter (testes de script) | 31 | 31 | 0 | 0 |
| Go sem banco (`-v`, inclui subtestes) | 660 | 648 | 0 | 12 (Postgres) |
| Go com Postgres (G7 + G8) | 18 | 18 | 0 | 0 |
| Go carga (G9) | 1 | 1 | 0 | 0 |
| Web UAT local (W3b) | 9 itens | 7 | 0 | 2 (pós-deploy) |

Nenhum comando de build ou teste ficou falhando no fim. A única falha foi W3a, de ambiente, e W3b a resolveu.

## 5. Cobertura

| Escopo | Comando | Exit | Valor | Piso | Verdict |
|---|---|---|---|---|---|
| App Flutter inteiro (piso do time, `team.md`) | F3 + F4 | 0 | 92,89% | 60% | Met |
| App Flutter contra o piso `mvp` do Testing Contract | F3 + F4 | 0 | 92,89% | 80% | Met |
| `runmid-api` `internal/appleauth` (u3) | G5 | 0 | 89,4% | 80% | Met |
| `runmid-api` `internal/storepurchase` (u4) | G6 | 0 | 80,8% | 80% | Met |
| Web | — | — | sem suíte | não se aplica (`team.md`: web sem suíte automatizada, UAT manual) | N/A |

## 6. Verificação de rastreabilidade (Passo 10)

`aidlc engine sensor-traceability --stage build-and-test` saiu com exit 0 e `"pass": false`: 79 IDs não cobertos e 166 motivos. A análise está em `cross-unit-traceability.md`. Resumo:

- 165 motivos são `target file does not exist` porque o campo `target` traz uma lista de arquivos em prosa (vários caminhos, testes entre parênteses, `;`, ou caminho sem o prefixo do repositório). Conferi o primeiro caminho de cada um, e o arquivo existe.
- **1 caminho está realmente desatualizado:** u1 `AC4.1.3` aponta para `lib/features/chat/chat_controller.dart`, que a u8 moveu para `lib/features/chat/presentation/chat_controller.dart`. A u8 marca `AC4.1.3` como OK com o caminho novo.
- O resto são as Deferred da u11 (FR7.x, AC7.1.x) e IDs N/A de escopo (AC2.1.6, AC8.1.2, AC8.1.3, AC12.1.4).

## 7. Falhas e escada de escalonamento

Todo comando passou, mas o predicado de falha da etapa também conta alvos `Unverified`. Esta rodada fecha com alvos `Unverified`; a matriz está em `build-and-test-summary.md`. A classificação e o impacto estimado de cada um seguem abaixo (degrau 2). Nenhum loop-back foi disparado nesta execução delegada: a decisão fica com o coordenador e a pessoa.

| Alvo | Causa | Correção identificável | Impacto estimado |
|---|---|---|---|
| NFR9.9 (`/verify` 10/s, loja falsa a 1 s, p95 dentro de NFR9.1) e NFR9.10 (webhooks 20/s), u4 | o teste de carga local não foi escrito na u4 (a traceability diz "fica para Build and Test") e o plano pula `performance-validation` | reabrir a code-generation da u4 para um `load_test.go` com build tag `load` e um `scripts/load_store_purchase.sh`, no mesmo molde de `internal/appleauth/adapters/load_test.go` | cerca de 1 a 2 h; custo zero (local, loja falsa via `httptest`); risco baixo, porque o build tag fica fora do `go test ./...` e não muda o código de produção |
| Medições em aparelho: NFR9.1 abertura a frio, NFR9.2 rolagem da lista com 500 itens, NFR9.3 retorno do login p95 ≤ 3 s em 4G, NFR4.7 App Links em aparelho | precisam de aparelho físico, e o `team.md` define uma rodada única em aparelho antes das lojas | nenhuma correção de código; executar o checklist humano em `integration-test-instructions.md` e `performance-test-instructions.md` | cerca de meio dia do mantenedor, em aparelho de referência, antes do envio |
| AC12.1.2, NFR3.1 e NFR3.2 (lado web: política de privacidade) | edição adiada pelo usuário para antes do envio às lojas | editar a página de privacidade da web | depende do texto jurídico; bloqueia o envio (`release-checklist.md`, "Páginas legais no ar") |
| UAT pós-deploy do `/.well-known` (itens 8 e 9) e ITMS-90683 da câmera | exigem deploy da web e envio do binário | o mantenedor faz depois do deploy e do upload | minutos; se a Apple recusar por ITMS-90683, entra `NSCameraUsageDescription` numa correção |
| `sensor-traceability` com `pass: false` | formato do `target` em prosa e um caminho desatualizado na u1 | corrigir só os `traceability.json` (artefatos, sem código): um caminho por entrada e o `AC4.1.3` da u1 com o caminho novo | cerca de 30 min; risco nulo para o produto |
| u11 inteira | despriorizada pelo usuário em 28/dez/2026 | nenhuma nesta entrega | — |
