# Plano de geração de código — U5 u5-web-associacao

## Summary

- Builds: os arquivos `/.well-known/apple-app-site-association` e `/.well-known/assetlinks.json` servidos pelo site, para os Universal Links e App Links do app
- Touches: `src/app/well-known/` (Route Handlers novos), `next.config.js` (`rewrites`), `.env.example`, `scripts/uat-well-known.sh`
- Tests: sem suíte automatizada (prática do time para a web), com `npm run lint`, `npm run build` e um roteiro de UAT de 9 itens em script `curl`

Repositório: `runmid-app` (este), em `main`, sem push. Um push em `main` faz deploy, então o deploy é ação do mantenedor.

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

## Passos

- [x] **Passo 1 — Verificar a base.** `npm run lint` e `npm run build` passam antes de qualquer mudança.
- [x] **Passo 2 — Mapa de hosts** (`src/app/well-known/hosts.ts`):
  - `runmind.com.br` e `www.runmind.com.br` apontam para prod;
  - `staging.runmind.com.br` só entra com `WELL_KNOWN_STAGING=1`;
  - qualquer outro host, inclusive `*.run.app`, não tem mapa.

  Só o cabeçalho `Host` conta; `X-Forwarded-Host` é ignorado. Origem: NFR2.1, NFR2.3, R-01 de infra.
- [x] **Passo 3 — Route Handler do AASA** (`src/app/well-known/aasa/route.ts`):
  - exporta `GET` e `HEAD`, com `dynamic = 'force-dynamic'` e `Content-Type: application/json`;
  - responde 200 com `Cache-Control: max-age=3600`, ou 404 com `no-store`;
  - o JSON (`applinks.details[].appIDs = ["<TEAM_ID>.<bundle>"]` e `components`) reivindica só os dois caminhos de callback;
  - o Team ID vem de `APPLE_TEAM_ID`.

  Origem: NFR2.2.
- [x] **Passo 4 — Route Handler do `assetlinks.json`** (`src/app/well-known/assetlinks/route.ts`). Usa `delegate_permission/common.handle_all_urls`, o `package_name` de cada sabor e `sha256_cert_fingerprints` vindo de `ANDROID_CERT_SHA256_PROD` e `ANDROID_CERT_SHA256_STAGING`.
- [x] **Passo 5 — `rewrites()`** em `next.config.js`, de `/.well-known/apple-app-site-association` e `/.well-known/assetlinks.json` para os Route Handlers, sem mexer no `headers()` atual.
- [x] **Passo 6 — Variáveis.** O `.env.example` ganha `APPLE_TEAM_ID`, `ANDROID_CERT_SHA256_PROD`, `ANDROID_CERT_SHA256_STAGING` e `WELL_KNOWN_STAGING`, só os nomes. A nota de deploy diz que elas entram no Cloud Run, pelos dois caminhos de deploy.
- [x] **Passo 7 — Roteiro de UAT** (`scripts/uat-well-known.sh`). O `curl` confere:
  - 200 e JSON válido nos dois arquivos;
  - HEAD;
  - `Host` trocado devolve 404;
  - `*.run.app` devolve 404;
  - nenhum redirecionamento;
  - os cabeçalhos;
  - a consulta ao CDN da Apple (`app-site-association.cdn-apple.com`);
  - o `assetlinks` pelo Digital Asset Links API.

  Roda à mão depois do deploy.
- [x] **Passo 8 — Verificação.** `npm run lint` e `npm run build` passam, e o resultado do UAT local (`npm run start` com `Host` trocado) fica registrado.
- [x] **Passo 9 — Documentação e rastreio.** `code-summary.md`, `source-manifest.json` e `traceability.json`.

## Assumptions

- O host de staging está em aberto: a decisão é do mantenedor. Esse host só aparece com `WELL_KNOWN_STAGING=1`, então nada quebra até a decisão sair (Passos 2 e 6).
