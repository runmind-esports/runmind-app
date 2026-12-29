# Resumo de Build and Test — intent `261227-reverse-eng-runmid-app-n`

Escopo `mvp`, Test Strategy **Standard**, modo de autonomia `autonomous`. São 14 unidades: 13 construídas, e a u11 foi adiada pelo usuário. Rodada de 28/dez/2026; os detalhes estão em `test-results.md`.

## Estado geral

- **Build:** verde nos três repositórios.
  - Flutter: `make codegen` e `flutter analyze` sem nenhum problema.
  - `runmid-api`: `go build` e `go vet` ok.
  - Web: `npm run lint` só com avisos antigos e `npm run build` ok.
- **Testes:** todos os comandos terminaram verdes.
  - Flutter: 1052/1052, com cobertura de 92,89%.
  - Scripts da u14: 31/31.
  - Go sem banco: 37 pacotes ok.
  - Go com Postgres: 18/18.
  - Carga da u3: p95 de 5,56 ms.
  - UAT local do `/.well-known`: 7 PASS e 2 SKIP, que só valem depois do deploy.
- **Uma falha de ambiente foi corrigida dentro da etapa:** o UAT do `/.well-known` sem as variáveis fictícias deu 4 FAIL. Esse é o 404 seguro projetado. Com as variáveis, deu 7 PASS. Nenhum arquivo foi alterado.
- **Decisão do usuário (28/dez/2026):** "Aceitar como pendência". A carga da u4 (NFR9.9 e NFR9.10) fica registrada como não verificada e não dispara loop-back; o mesmo vale para os outros alvos `Unverified`, que já estão no checklist humano antes das lojas. A Etapa segue para o gate. O caminho de AC4.1.3 no `traceability.json` da u1 foi corrigido para `lib/features/chat/presentation/chat_controller.dart`.
- **Resultado da etapa pelo predicado de falha: não concluída com sucesso.**
  - Nenhum comando falhou e nenhum alvo ficou `Not Met`.
  - Ficam alvos `Unverified`:
    - medições em aparelho;
    - carga da u4;
    - política de privacidade da web;
    - itens que só existem depois do deploy ou do upload;
    - o sensor de rastreabilidade com `pass: false` por formato.
  - O diagnóstico e o impacto estimado estão em `test-results.md` §7. Nenhum loop-back foi disparado nesta execução delegada.

## Tipos de teste gerados

| Tipo | Arquivo | Estado |
|---|---|---|
| Build | `build-instructions.md` | executado |
| Unidade, widget, golden e integração em VM (Flutter) | instruções por unidade + suíte completa | executado |
| Integração entre unidades e com Postgres | `integration-test-instructions.md` | VM e Postgres executados; checklist em aparelho pendente (humano) |
| Desempenho | `performance-test-instructions.md` | carga da u3 executada; carga da u4 não escrita; aparelho pendente |
| Segurança | `security-test-instructions.md` | estáticas e scripts executados; scan do binário real pendente |
| Rastreabilidade | `cross-unit-traceability.md` | sensor FAIL por formato; nenhum requisito do escopo sem código |

## Cobertura esperada

| Escopo | Piso | Atual |
|---|---|---|
| App Flutter, para todo o código medido (`team.md`: 60% substitui o padrão `mvp`) | 60% | 92,89% |
| App Flutter, contra o "80% line-coverage floor" do Testing Contract | 80% | 92,89% |
| u3 `internal/appleauth` | 80% | 89,4% |
| u4 `internal/storepurchase` (sem banco) | 80% | 80,8% |
| u5 web | sem suíte (`team.md`) | UAT 7/7 local |
| Unidades Flutter (u1, u2, u6 a u10, u12 a u14) | sem piso próprio; vale o piso do app | — |

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| BT-FL-BUILD | `team.md` Code Style; u1 `unit-test-instructions.md` | `make codegen` e `flutter analyze` sem erro | codegen ok (0 outputs); `No issues found!` | `test-results.md` F1, F2 | build-and-test | Met |
| BT-FL-TEST | Testing Contract (todas as unidades Flutter) | suíte completa verde | 1052/1052 | F3 | build-and-test | Met |
| BT-FL-COV60 | `team.md` Testing Posture (Flutter, 60%) | ≥ 60% das linhas no `runmind-app-flutter` | 92,89% (6728/7243) | F4, repositório `runmind-app-flutter` | build-and-test | Met |
| BT-FL-COV80 | Testing Contract, "Meet an 80% line-coverage floor." (u1, u2, u6 a u10, u12 a u14) | ≥ 80% | 92,89% | F4, repositório `runmind-app-flutter` | build-and-test | Met |
| BT-FL-GATES | u14 `unit-test-instructions.md`; `release-checklist.md` etapas 3 a 6 | `make secrets`, `version-gate`, `crashlytics-gate` e `test_*.sh` verdes | todos OK; 31/31 casos | F5 a F11 | build-and-test | Met |
| BT-API-BUILD | u3 e u4 `unit-test-instructions.md` | `go build`, `go vet` e `go test ./...` verdes | ok; 37 pacotes ok; 12 SKIP de Postgres sem URL | G1 a G3, repositório `runmid-api` | build-and-test | Met |
| BT-U3-COV | u3 `unit-test-instructions.md`, Cobertura | ≥ 80% em `internal/appleauth` | 89,4% | G5 | build-and-test | Met |
| BT-U4-COV | u4 `unit-test-instructions.md`, Cobertura | ≥ 80% em `internal/storepurchase` | 80,8% | G6 | build-and-test | Met |
| BT-U3-IT | u3 `unit-test-instructions.md` passo 2 | testes de Postgres da Apple verdes | 3/3 PASS | G7 | build-and-test | Met |
| BT-U4-IT | u4 `unit-test-instructions.md` passo 2 | posse concorrente verde com `-race` | 15/15 PASS, sem race | G8 | build-and-test | Met |
| u3-NFR9.6 | u3 `nfr-requirements/` (20 logins/s, p95 ≤ 300 ms) | p95 ≤ 300 ms a 20/s | p95 5,56 ms; 0 não-200 (máquina local) | G9 | build-and-test | Met |
| u4-NFR9.9 | u4 `nfr-requirements/scalability-requirements.md` | `/verify` 10/s, loja a 1 s, p95 dentro do NFR9.1 da u4 | não medido: teste de carga não existe | `test-results.md` §7; `performance-test-instructions.md` §2 | nenhuma no plano (`performance-validation` = SKIP) | Unverified |
| u4-NFR9.10 | u4 `nfr-requirements/scalability-requirements.md` | webhooks 20/s | não medido: teste de carga não existe | idem | nenhuma no plano | Unverified |
| BT-WEB-LINT | u5 `unit-test-instructions.md` 1 | `npm run lint` sem erro | 0 erros; 6 avisos antigos `no-img-element` | W1 | build-and-test | Met |
| BT-WEB-BUILD | u5 `unit-test-instructions.md` 2 | `npm run build` ok, com as rotas `/well-known/*` dinâmicas | ok; `ƒ /well-known/aasa`, `ƒ /well-known/assetlinks` | W2 | build-and-test | Met |
| u5-UAT-LOCAL | u5 `unit-test-instructions.md` 3 | itens 1 a 7 PASS | 7 PASS, 0 FAIL (2 SKIP pós-deploy) | W3b (W3a: falha de ambiente, corrigida) | build-and-test | Met |
| u5-UAT-PROD | u5 `unit-test-instructions.md` 4 (itens 8 e 9) | CDN da Apple e DAL do Google validam | não executado: depende do deploy | `security-test-instructions.md` S7 | mantenedor, depois do deploy (fora do plano) | Unverified |
| u5-AC12.1.2 / u5-NFR3.1 / u5-NFR3.2 | u5 traceability (política de privacidade) | política publicada e coerente com as declarações das lojas | edição adiada pelo usuário | `cross-unit-traceability.md`, Deferred | mantenedor, antes do envio | Unverified |
| u7-NFR9.1 | u7/u1 `nfr-requirements/` (abertura a frio) | primeira tela sem esperar rede; gate ≤ 5 s | só o teste com teto de 5 s; sem medição em aparelho | `performance-test-instructions.md` P1 | rodada única em aparelho (`team.md`), fora do plano | Unverified |
| u8-NFR9.2 | u8 `nfr-requirements/` (rolagem com 500 itens) | p90 de build e raster dentro da meta, em `prod` profile | teste escrito (`integration_test/conversation_list_scroll_perf_test.dart`), não executado | P2 | rodada única em aparelho | Unverified |
| u2-NFR9.3 | u2 `nfr-requirements/` | p95 ≤ 3 s em 4G do retorno até a primeira tela | não medido | P3 | rodada única em aparelho | Unverified |
| u2-NFR4.7 | u2 `nfr-requirements/` | App Links e Universal Links em iOS 15/atual e Android 9/atual | não verificado | `integration-test-instructions.md` A3 | rodada única em aparelho, com a u5 no ar | Unverified |
| u14-SCAN-REAL | u14 `release-checklist.md` etapa 9 | `make scan-binary` limpo no AAB e IPA reais | só casos sintéticos (13/13) | `security-test-instructions.md` S1 | mantenedor, no build de release | Unverified |
| u14-ITMS-90683 | plano da u14 (só galeria, sem chave de câmera) | sem ITMS-90683 no upload | não verificável sem upload | S4 | mantenedor, no upload | Unverified |
| BT-TRACE | Passo 10 (`sensor-traceability`) | `pass: true` | `pass: false`: 79 IDs; formato do `target` + 1 caminho desatualizado (u1 AC4.1.3) | `cross-unit-traceability.md` | build-and-test (correção de artefato) | Unverified |
| BT-CI | Testing Contract, "Run the selected tests in CI before merge." | testes no CI antes do merge | CI Pipeline, later in this plan, sets up CI to run these tests before merge | `aidlc-state.md`: `ci-pipeline` = EXECUTE, `[ ]` | ci-pipeline | N/A |
| BT-WEB-COV | Testing Contract da u5 ("Meet an 80% line-coverage floor.") | — | a web não tem suíte automatizada por prática afirmada (`team.md`, Testing Posture: "Web: nenhuma suíte automatizada nova"); a verificação é o UAT | `team.md` | — | N/A |
| u11-* | u11 (FR7.x, AC7.1.x e NFR locais) | — | unidade despriorizada pelo usuário em 28/dez/2026; fora desta entrega | u11 `traceability.json` (tudo Deferred) | — | N/A |

## Prontidão

| Dimensão | Estado | Motivo |
|---|---|---|
| Pronto para build | **sim** | os três repositórios buildam; a geração de código está em dia |
| Pronto para teste | **sim** | todas as suítes verdes; os pisos de cobertura foram atingidos |
| Pronto para deploy / envio às lojas | **não** | faltam a política de privacidade, a rodada em aparelho (P1 a P4, A1 a A14), o scan do binário real e a carga da u4; o deploy de u3 e u4 é anterior à janela de rollout |

## Riscos conhecidos: achados Minor abertos das revisões

Os dois Major das revisões foram resolvidos:

- **u1 R-01:** a recusa do refresh com qualquer 4xx ficou documentada no código como decisão, em `refresh_client.dart:83`.
- **u3 R-01:** `DATABASE_URL_DIRECT` entrou na lista fechada de `--set-secrets`.

O u4 R-02 foi fechado nesta etapa (G8).

| Unidade | ID | Achado (resumo) |
|---|---|---|
| u1 | R-02 | NFR9.1 marcado OK sem a medição de abertura a frio registrada (fica para P1) |
| u1 | R-03 | migrações iOS sem commit (UIScene, SPM) listadas como escrita da u1, sem passo no plano |
| u2 | R-01 | `autoVerify` dos App Links só pode ser conferido em aparelho com a u5 no ar (A3) |
| u2 | R-02 | `state` divergente mantém o fluxo pendente até 5 min |
| u3 | R-02 | métricas, alertas e painel (NFR8.2, NFR8.3) não gerados; só a linha de log `auth_apple` |
| u3 | R-03 | busca de username livre não atômica; corrida com o mesmo prefixo pode dar 500 |
| u3 | R-04 | conta nova com o mesmo e-mail de conta existente com outro `apple_user_id` |
| u3 | R-05 | a validação do Google (u4) reutiliza o `KeyCache` do `appleauth` (acoplamento) |
| u4 | R-01 | credencial de loja ausente → `logger.Fatal` no arranque; deploy de u3 e u4 juntos |
| u5 | R-01 | `www.runmind.com.br` responde 200; o security-design pedia outra regra |
| u5 | R-02 | a UAT remota aceita qualquer 4xx no item 4 |
| u5 | R-03 | a rota interna `/well-known/*` fica acessível diretamente (mesmo Host) |
| u6 | R-01 | `core/` importa tipos de `features/integrations` (dependência invertida) |
| u6 | R-02 | sessão que acaba durante a troca descarta o resultado sem relato |
| u6 | R-03 | prazo de 30 s sem teste com `fake_async` |
| u7 | R-01 | log de erro de conexão sem teste que o trave |
| u8 | R-01 | o alerta W13 lê o status de integração uma vez ao abrir o chat |
| u9 | R-01 | o corpo sensível só é zerado na falha; no sucesso fica até o descarte |
| u9 | R-02 | a prova do ADR-006 é estática |
| u10 | R-01 | "Tentar de novo" em vez de "Tentar novamente" |
| u10 | R-02 | o domínio chama o `ErrorReporter` estático (Sentry) |
| u10 | R-03 | UUID do evento sai `[removido]` no relato `events.invalid_item` |
| u10 | R-04 | nenhum teste do evento perto da meia-noite UTC no fuso local |
| u10 | R-05 | teste frágil por texto-fonte (`canLaunch`) |
| u11 | R-01 | o plano cita braços de `switch` de `providerNotConnected` que não existem em `lib/` |
| u12 | R-01 | `refresh()` pode devolver uma leitura de tier anterior ao `/verify` |
| u12 | R-02 | o contrato não lista `PURCHASE_OWNED_BY_OTHER_ACCOUNT` nem o 500 `INTERNAL` |
| u12 | R-03 | `PurchaseDetails` de compras recusadas e pendentes ficam no mapa até o fim do processo |
| u13 | R-01 | a chave `runmind_triage_pause` não é apagada na exclusão da conta |
| u13 | R-02 | `core/` importa tipos de feature (mesma origem do u6 R-01) |
| u13 | R-03 | código da Apple solto no texto escapa do scrub (risco baixo) |
| u14 | R-01 | leitura UTF-16 do `scan_binary.sh` provada só com binários falsos |
| u14 | R-02 | o `release_build.sh` envia símbolos ao Sentry (única ação de rede) |

## Pendências

1. Escrever o teste de carga da u4 (NFR9.9 e NFR9.10), reabrindo a code-generation da u4: cerca de 1 a 2 h, custo zero, risco baixo.
2. Corrigir o formato dos `traceability.json` (um caminho por entrada; u1 `AC4.1.3`): cerca de 30 min, só artefato.
3. Publicar a política de privacidade da web (adiada pelo usuário), antes do envio.
4. Fazer a rodada única em aparelho (P1 a P4, A1 a A14), o scan do binário real (S1 a S4) e o UAT de produção do `/.well-known` (S7), pelo mantenedor, antes e durante o envio.
5. Fazer o deploy de u3 e u4 antes da janela de rollout, com as credenciais das lojas (S8). O backend fica congelado na janela.
