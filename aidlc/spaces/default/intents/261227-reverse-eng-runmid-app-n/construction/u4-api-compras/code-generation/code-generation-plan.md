# Plano de geração de código — U4 u4-api-compras

## Summary

- Builds: validação de compras da App Store e do Google Play no `runmid-api`, com `/verify`, notificações das lojas e posse única da assinatura
- Touches: `internal/storepurchase/` (novo, em `domain/`, `ports/`, `usecases/` e `adapters/`), `internal/subscription/` (fontes e status novos), router, `InitSchema`, `go.mod`, `Makefile`
- Tests: cerca de 45 testes Go, de unidade e de handler, mais 6 de integração com Postgres (5 de concorrência da posse e 1 de idempotência)

Repositório: `runmid-api` (`../runmid-api`), em `main`, sem push. O deploy é do mantenedor, antes da janela de rollout.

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

- [x] **Passo 1 — Verificar o executor.** `go test ./internal/subscription/...` passa no estado atual, e o comando fica registrado.
- [x] **Passo 2 — Migração** (`InitSchema`). Cria e altera:
  - a tabela `store_transactions` (`id`, `user_id`, `platform`, `store_transaction_id`, `original_transaction_id`, `ownership_key`, `product_id`, `status`, `expires_at`, `created_at`, `updated_at`);
  - em `store_transactions`, o índice único `(platform, store_transaction_id)` (BR1.3) e o índice `(platform, ownership_key)` (BR3.1);
  - a tabela `store_notifications` (`id`, `platform`, `notification_id` único, `received_at`, `result`) (BR5.2);
  - em `subscriptions.source`, os valores `app_store` e `google_play` (FR9.2);
  - em `subscriptions.status`, o valor `revoked` (contrato 2).

  Os nomes saem de `entities.md`. A migração só cresce o esquema (NFR7.2).
- [x] **Passo 3 — Catálogo.** `StoreProductCatalog` como configuração: `pro_monthly`, `pro_semestral` e `pro_yearly` dão o tier `pro`. Qualquer outro produto responde 422 `PRODUCT_UNKNOWN` (BR1.2). Teste RED antes.
- [x] **Passo 4 — RED: conferência da App Store** (`internal/storepurchase/adapters/appstore_verifier_test.go`). Casos:
  - JWS com cadeia até a Apple Root CA G3 (certificados de teste);
  - `bundleId` e produto;
  - loja fora do ar ou 10 s sem resposta: 503 `STORE_UNAVAILABLE`;
  - mapeamento para `active`, `expired`, `revoked` e `pending`.

  Origem: BR2.1, BR2.4, BR2.5, NFR2.2.
- [x] **Passo 5 — GREEN: `internal/storepurchase/adapters/appstore_verifier.go`**, cliente da App Store Server API com JWT ES256 a partir dos segredos (só os nomes).
- [x] **Passo 6 — RED e GREEN: conferência do Play** (`internal/storepurchase/adapters/play_verifier.go` e testes). Usa `purchases.subscriptionsv2.get`, faz o `acknowledge` antes de responder e trata o `linkedPurchaseToken`. Origem: BR2.2, BR2.3.
- [x] **Passo 7 — RED: posse única** (`internal/storepurchase/adapters/ownership_test.go`, integração com Postgres). Os 5 testes:
  1. duas contas com o mesmo `purchaseToken` e `orderId` diferentes;
  2. o caso equivalente no iOS (`original_transaction_id`);
  3. `/verify` concorrendo com um webhook;
  4. `linkedPurchaseToken` com duas chaves;
  5. a posse liberada quando a assinatura vence, é revogada ou a conta é excluída.

  Origem: BR3.1–BR3.3, NFR2.4 e o Major de nfr-requirements.
- [x] **Passo 8 — GREEN: posse.** A transação começa com `pg_advisory_xact_lock(hashtextextended('store_owner:'||platform||':'||ownership_key,0))`. Com duas chaves, elas são travadas em ordem alfabética. Depois lê o dono e grava. Se a posse for de outra conta, responde 422 `PURCHASE_OWNED_BY_OTHER_ACCOUNT`.
- [x] **Passo 9 — RED e GREEN: atualização da `Subscription`.** Fonte da loja, `CustomerID` vazio nas linhas da loja e sem rebaixar uma assinatura de outra fonte. No desempate do tier, `revoked` e `billing_issue` não contam como pagos. Restaurar sem nada válido responde 200. Origem: BR4.1–BR4.3.
- [x] **Passo 10 — Handler `/verify`**, com 400, 401, 422 e 503, corpo limitado e idempotência por `transactionId` (BR1.1, BR1.3). Testes de handler.
- [x] **Passo 11 — RED e GREEN: notificações da App Store V2.** JWS autêntico, uma vez só por `notificationUUID`, consulta à loja antes de mudar o tier, notificação sem dono registrada e ignorada, e 5xx em falha no meio. Origem: BR5.1–BR5.5.
- [x] **Passo 12 — RED e GREEN: Play RTDN via Pub/Sub push.** O token OIDC é conferido pelo `aud` e pela conta de push, sem processar duas vezes o mesmo `messageId`. O teste usa um token OIDC falso. Origem: BR5.1, NFR2.5, NFR2.6.
- [x] **Passo 13 — Logs e métricas.** Os logs nunca levam `purchaseToken` nem o payload assinado (BR6.2), o que um teste confere. Os campos seguem o `observability-design`.
- [x] **Passo 14 — Configuração.**
  - O `Makefile` (`deploy-with-secrets`) ganha os 5 segredos novos, só pelos nomes, para que um deploy manual não os apague (Major do Infra Design).
  - As variáveis de ambiente da loja ficam documentadas.
  - O router ganha as rotas.
- [x] **Passo 15 — Documentação e rastreio.** `code-summary.md`, `source-manifest.json`, `traceability.json` e a lista do que precisa ser configurado nos consoles e no GCP: tópico `play-rtdn`, assinatura push com OIDC e URLs de notificação V2.

## Assumptions

Nenhuma. Todos os elementos de dados vêm de `entities.md` e `rules.md`.
