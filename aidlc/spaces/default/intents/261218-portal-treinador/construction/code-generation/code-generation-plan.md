# Code Generation Plan — Portal do Treinador (RunMind)

## Summary

- Builds: 4 novos pacotes Go em `runmid-api` (classificação, grupos, triagem clínica, fila de
  exceções) + endpoints REST + 1 nova feature de frontend (`portal-trainer`) em `runmid-app`
  com navegação lateral e 4 telas.
- Touches: `runmid-api/internal/{classification,groupmanagement,clinicaltriage,exceptionsqueue}/`
  (novos), `runmid-api/internal/portal/adapters/handler.go` (novas rotas), `runmid-app/src/features/portal-trainer/` (novo),
  `runmid-app/src/features/portal-auth/components/PortalSidebar.tsx` (navegação).
- Tests: requirement-driven, 1 teste de caminho feliz por componente/requisito (estratégia
  Minimal) — ~10-12 testes Go (`*_test.go`) cobrindo os 5 FRs; frontend sem suíte automatizada
  nova, por decisão afirmada do time (team-practices.md — Testing Posture).

## Assumptions

- Adds `Classification.metodo` como campo livre (string) pra registrar qual algoritmo/versão
  classificou o corredor, já que FR2.2 exige que os parâmetros (cortes/zonas) sejam
  configuráveis — nenhum requisito nomeia esse campo especificamente, mas o código precisa de
  um jeito de rastrear qual configuração foi usada. (Step 1)

## Steps

- [x] **Step 1 — Backend: ClassificationComponent** (`runmid-api/internal/classification/`)
      domain.go (entidade `Classification`), usecases (classificar corredor, aplicar
      cortes/zonas configuráveis via variável de ambiente/config, fallback quando falha),
      adapters/handler.go (`POST /api/v1/trainer/classification/run`,
      `GET /api/v1/trainer/classification/{corredorId}`). Implementa FR2, FR2.1, FR2.2, FR2.3
      → US1.2, AC1.2.1-AC1.2.4.
- [x] **Step 2 — Backend: GroupManagementComponent** (`runmid-api/internal/groupmanagement/`)
      domain.go (`Grupo`, `AtribuicaoManual`, mapeamento nivel→CoachingProfile.slug), usecases
      (listar 12 grupos, editar/publicar plano-base com propagação retroativa imediata,
      atribuição manual), adapters/handler.go (`GET /api/v1/trainer/groups`,
      `GET /api/v1/trainer/groups/{id}`, `PUT /api/v1/trainer/groups/{id}/plan`,
      `POST /api/v1/trainer/groups/{id}/assign-manual`). Implementa FR1.3, FR3, FR3.1-FR3.3 →
      US1.1 (parcial), US1.3, AC1.1.4, AC1.3.1-AC1.3.4.
- [x] **Step 3 — Backend: ClinicalTriageComponent** (`runmid-api/internal/clinicaltriage/`)
      domain.go (`TriageCase`), usecases (registrar sinal, anexar laudo, atualizar status),
      adapters/handler.go (`GET /api/v1/trainer/triage`, `GET /api/v1/trainer/triage/{id}`,
      `PATCH /api/v1/trainer/triage/{id}`). Implementa FR4, FR4.1-FR4.3 → US1.4,
      AC1.4.1-AC1.4.4.
- [x] **Step 4 — Backend: ExceptionsQueueComponent** (`runmid-api/internal/exceptionsqueue/`)
      usecases (agregação em tempo real: falhas de classificação de U1, planos pendentes de
      U2, casos abertos de U3), adapters/handler.go (`GET /api/v1/trainer/exceptions`).
      Implementa FR5, FR5.1-FR5.2 → US1.5, AC1.5.1-AC1.5.4.
- [x] **Step 5 — Backend: testes Go** um `*_test.go` de caminho feliz por pacote (4 arquivos),
      cobrindo FR2, FR3, FR4, FR5 (1 teste cada no mínimo).
- [x] **Step 6 — Frontend: módulo `portal-trainer`**
      (`runmid-app/src/features/portal-trainer/`) com `components/`, `hooks/`, `services/`,
      `types/`, barrel `index.ts`, seguindo o padrão já observado em `portal-coaching`.
      Services: `groupsApi.ts`, `classificationApi.ts`, `triageApi.ts`, `exceptionsApi.ts`
      (Axios via `portalApiClient`, padrão `errorMessage()`). Hooks React Query:
      `useGroups`, `useGroupDetail`, `useTriageCases`, `useExceptionsQueue`.
- [x] **Step 7 — Frontend: navegação lateral** nova para o Portal do Treinador (Dashboard,
      Grupos, Fila de Exceções, Triagem de Segurança), substituindo as abas internas do
      `TrainerPortal.tsx`; atualizar `PortalSidebar.tsx`/rotas em `src/app/portal/trainer/`.
      Implementa FR1 → US1.1, AC1.1.1.
- [x] **Step 8 — Frontend: Tela Dashboard** (`GroupsDashboard.tsx`) — grid de 12 `GroupCard`
      (skeleton de loading), `ExceptionsCounter` em destaque (erro com retry + último valor
      conhecido). Implementa FR1.1, FR1.2 → AC1.1.2, AC1.1.3, AC1.1.5.
- [x] **Step 9 — Frontend: Tela Detalhe do Grupo** (`GroupDetailPage.tsx`) — abas
      Plano-base/Classificação/Casos, `PlanEditModal`, `AthleteRow` com badge
      automático/manual, editor de perfis/regras (reaproveita componentes existentes de
      `portal-coaching`). Implementa FR1.3 → AC1.1.4, AC1.2.4, AC1.3.1-AC1.3.4.
- [x] **Step 10 — Frontend: Tela Triagem de Segurança** (`TriagePage.tsx`,
      `TriageCaseModal.tsx`) — tabela + modal com disclaimer sempre visível. Implementa
      FR4 → AC1.4.1-AC1.4.4.
- [x] **Step 11 — Frontend: Tela Fila de Exceções** (`ExceptionsQueuePage.tsx`) — lista
      filtrável por urgência/grupo. Implementa FR5 → AC1.5.1-AC1.5.4.
- [x] **Step 12 — Documentação** — `code-summary.md` com decisões e desvios.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "a revisão manual e UAT (user acceptance testing) continuam sendo o gate principal para esta feature — sem introdução de suíte automatizada nova; cada fase é verificada manualmente antes de avançar, e os itens de verificação humana são registrados como UAT ao final da fase, não antes.",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Ordering**: a revisão manual e UAT (user acceptance testing) continuam\n  sendo o gate principal para esta feature — sem introdução de suíte\n  automatizada nova; cada fase é verificada manualmente antes de avançar,\n  e os itens de verificação humana são registrados como UAT ao final da\n  fase, não antes.\n- **Methodology evidence**: zero arquivos `*.test.*`/`*.spec.*` em todo o\n  repositório; nenhum framework de teste (Jest/Vitest/Playwright/Cypress/\n  Testing Library) no `package.json` ou em config na raiz; nenhum script de\n  teste em `package.json` (`scripts` só tem `dev`, `build`, `lint`, `start`).\n  Confirmado também em `aidlc/spaces/default/codekb/runmid-app/\n  technology-stack.md` e `code-quality-assessment.md` (\"Nenhum teste\n  automatizado existe no repositório\"). O `ci.yml` do backend sibling\n  (`runmid-api`, não escaneado aqui) roda testes Go, mas **não** bloqueia\n  merge — consistente com a postura observada no frontend."
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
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
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:207beecb73461713b2f537bbae239c9b4cd60e68e909e9b8a5dd2f695d5ff3fe",
  "contract_sha256": "sha256:150dafab272e2b0a7edc068d2934b89fd7d4fd2ad971b333d51a7f39584d7f3d"
}
```
