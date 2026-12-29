# Plano de geração de código — U11 u11-atividades (ADIADA)

## Summary

- Builds: nada. Em 28/dez/2026 o usuário despriorizou a U11 ("a u11 pode despriorizar, não vamos ter no app flutter"; depois "faça como achar melhor"). A área Treino (Dashboard, Semana, Histórico e detalhe de atividade do Strava) NÃO entra no app Flutter nesta entrega. Este plano substitui o plano de 23 etapas aprovado antes, que chegou às Etapas 1 a 4, e só desfaz o código parcial que essas etapas deixaram.
- Touches: `../runmind-app-flutter`: apaga `lib/features/training/`, `test/features/training/` e `test/integration/u11_training_test.dart`; tira de `lib/app/route_screens.dart` as entradas `training` e `trainingActivity`, que voltam a abrir "Em breve" como antes da U11; tira de `lib/core/l10n/arb/app_{pt,en}.arb` as chaves `training*` que não são usadas fora da feature apagada; volta os testes de `test/app/` que a Etapa 2 antiga mudou para esperar a tela Treino. **Mantém** `ApiError.providerNotConnected` em `lib/core/network/api_error.dart` e `api_client.dart`, o braço dela nos `switch` das seis features e os testes dela em `test/core/network/api_client_test.dart`. É uma variante genérica do core, já testada, e o `runmid-api` já responde `STRAVA_NOT_CONNECTED` a outras chamadas.
- Tests: nenhum teste novo. A suíte inteira continua verde, com `flutter analyze` limpo e o piso de 60% atendido.

Fontes: decisão do usuário nesta conversa (28/dez/2026); `inception/units-generation/unit-of-work.md` (U11); `inception/requirements-analysis/requirements.md` (FR7.1 a FR7.3, NFR9); `inception/user-stories/stories.md` (US7.1).

Testing Contract: `custom` (`sha256:4630f7c7de302603a75b7e2a6fad7b109c312d533b897ab229e020b526a2bfe9`). Não há lógica nova para testar antes. A remoção é verificada pela suíte inteira verde, por `flutter analyze` e pela cobertura de pelo menos 60% (`./scripts/check_coverage.sh 60`).

Repositório de destino: `/Users/douglas.mesquita/Documents/runmid/runmind-app-flutter`. **Backend intocado.** Não toca em `ios/`, `android/`, `env/`, `pubspec.yaml` nem nas features das outras unidades, fora o que está listado acima. Sem commit.

## Estrutura das features

Nenhuma feature nova. `lib/features/training/` deixa de existir.

## Elementos de dados

Nenhum.

## Etapas

- [x] **Etapa 1 — Remover a feature parcial.** Apagar `lib/features/training/`, `test/features/training/`, `test/integration/u11_training_test.dart` e, se existir e for da U11, `test/core/observability/error_reporter_strava_test.dart` e `test/app/training_route_test.dart`. Antes de apagar, conferir com `grep` que nenhum arquivo fora dessas pastas importa `features/training`.
- [x] **Etapa 2 — Rotas e textos.** Em `lib/app/route_screens.dart`, tirar `AppRoute.training` e `AppRoute.trainingActivity`, que voltam a "Em breve" (`AppRoute` em `lib/core/routing/app_routes.dart` fica como está). Em `app_pt.arb` e `app_en.arb`, tirar as chaves `training*` que só a feature apagada usava. Rodar `make codegen`. Voltar os testes de `test/app/` que a U11 alterou para o comportamento de antes, em que Treino abre "Em breve".
- [x] **Etapa 3 — Verificação e registros.** `flutter analyze` sem avisos, `flutter test --coverage` verde e `./scripts/check_coverage.sh 60`. Escrever `code-summary.md` com o que foi desfeito e o que ficou (`providerNotConnected`). Escrever `source-manifest.json` com os arquivos alterados que continuam existindo, um por um e só os não ignorados pelo git. Escrever `traceability.json` com FR7.1 a FR7.3, AC7.1.1 a AC7.1.3 e os NFR da U11 como `Deferred`, motivo "U11 despriorizada pelo usuário em 28/dez/2026: Treino fora do app Flutter nesta entrega".

## Rastreio história → etapas

| História | Situação |
|---|---|
| US7.1 (AC7.1.1 a AC7.1.3) | Deferred: fora desta entrega por decisão do usuário |

## Pontos para o usuário decidir

Nenhum. O usuário já decidiu adiar a U11 e deixou o "como" a critério do time. A escolha foi manter `providerNotConnected` no core, porque é genérica e já está testada.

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
