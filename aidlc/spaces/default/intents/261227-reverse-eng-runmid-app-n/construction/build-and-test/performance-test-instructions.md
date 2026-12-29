# Instruções de testes de desempenho

As metas de desempenho vêm dos `nfr-requirements/` de cada unidade. Os IDs de NFR são locais de cada unidade, por isso a unidade aparece junto do ID. O plano pula `performance-validation`, então nenhuma etapa posterior do AI-DLC é dona destas medições. As que não rodaram aqui ficam `Unverified` no `build-and-test-summary.md`.

## 1. Medidas automatizadas (rodaram nesta etapa)

| Alvo | Meta | Como | Resultado |
|---|---|---|---|
| u3 NFR9.6, carga do `/api/v1/auth/apple` | 20 logins/s numa instância, p95 dentro dos 300 ms do NFR9.1 | `TEST_DATABASE_URL=… bash scripts/load_apple_auth.sh` (build tag `load`, handler real via `httptest`, JWKS falso, `sub` novo a cada pedido) | 600 pedidos, 0 não-200, p50 3,29 ms, **p95 5,56 ms**, máx 30,2 ms, 1 busca de chaves: **Met**. Medido em máquina local, não no Cloud Run. |
| Desempenho de UI em testes de widget (u7 NFR9.2, u8 NFR9.3–9.6, u9, u10, u6) | construção sob demanda, menos de 50 linhas com 500 itens, paginação de 30, imagens decodificadas no tamanho exibido, primeiro quadro sem esperar rede | `flutter test`, dentro da suíte completa | passaram (F3) |

## 2. Carga do backend de compras (u4): não executada, `Unverified`

| Alvo | Meta |
|---|---|
| u4 NFR9.9 | `/verify` aguenta 10 pedidos/s numa instância, com a loja falsa respondendo em 1 s, sem passar o p95 do NFR9.1 da u4 |
| u4 NFR9.10 | webhooks aguentam 20 notificações/s numa instância |

**Situação:** a u4 não escreveu o teste de carga, e a traceability dela diz "fica para Build and Test". Esta etapa não altera código, então o teste não foi criado.

**Como fazer, como correção da code-generation da u4:**

1. Criar `internal/storepurchase/adapters/load_test.go` com `//go:build load`, no molde de `internal/appleauth/adapters/load_test.go`: o handler real via `httptest` e as lojas falsas (App Store Server API e Play Developer API) com `time.Sleep(1 * time.Second)`.
2. Criar `scripts/load_store_purchase.sh`, com `LOAD_RPS` (padrão 10 para `/verify` e 20 para webhooks) e `LOAD_SECONDS=30`.
3. Rodar com `TEST_DATABASE_URL` num banco descartável e registrar p50, p95, máximo e não-200.

**Impacto estimado:** cerca de 1 a 2 h, custo zero e risco baixo, porque o build tag fica fora do `go test ./...`.

## 3. Medições em aparelho (checklist humano, rodada única antes das lojas)

**Pré-requisitos:** sabor `prod`, aparelho Android intermediário de referência (o mesmo da u1) e um iPhone; build de release ou profile, conforme o item.

| # | Alvo | Meta | Como medir | Registro |
|---|---|---|---|---|
| P1 | **NFR9.1, abertura a frio** (u1/u7; sem meta numérica na u1 [Q2], e a u7 exige o gate de onboarding com teto de 5 s) | a primeira tela aparece sem esperar rede, exceto a renovação de token vencido | Android: `adb shell am start -W -n com.br.runmind.app/.MainActivity`, 5 vezes depois de `am force-stop`, anotando `TotalTime`; iOS: Instruments > App Launch; repetir em modo avião | etapa 14 de `store/release-checklist.md`, com mediana e máximo |
| P2 | **NFR9.2, rolagem da lista de conversas** (u8) | com 500 itens, no sabor `prod` em modo profile, p90 do tempo de build e do raster por quadro dentro da meta da u8 | `flutter drive --profile --flavor prod --driver=test_driver/integration_test.dart --target=integration_test/conversation_list_scroll_perf_test.dart`, com o aparelho conectado | o resumo de timeline gerado pelo driver, anexado ao checklist |
| P3 | **NFR9.3, retorno do login** (u2) | do retorno aceito até a primeira tela depois do login: p95 ≤ 3 s em 4G [assumption] | 10 logins por provedor em rede 4G real (ou limitada a 4G), cronometrados pelo vídeo da tela ou pelos breadcrumbs do Sentry | tabela com os 10 tempos por provedor |
| P4 | u6 NFR9.1, aba Integrações | ≤ 2 s em 4G | abrir a aba 5 vezes depois de abrir o app a frio | tempos no checklist |

**Critério:** um item fora da meta bloqueia o envio. A correção entra numa nova versão pelo mesmo caminho (etapa 1 do checklist), e o backend continua congelado na janela de rollout.

## 4. Regressão

Não existe CI para o app (`team.md`). A regressão de desempenho de UI fica coberta pelos testes de widget dentro de `make check`. As medições P1 a P4 se repetem a cada envio às lojas.
