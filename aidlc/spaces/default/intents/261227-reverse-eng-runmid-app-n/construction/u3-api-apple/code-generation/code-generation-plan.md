# Plano de geração de código — U3 u3-api-apple

## Summary

- Builds: `POST /api/v1/auth/apple` no `runmid-api` e a revogação na Apple dentro do `DELETE /users/me` que já existe
- Touches: `internal/appleauth/{domain,ports,usecases,adapters}/` (novo), `internal/shared/adapters/user_repository.go`, `internal/user/usecases/delete_account.go`, router, `InitSchema`, `go.mod`, `Makefile`
- Tests: cerca de 30 testes Go, de unidade e de handler, mais 2 de integração com Postgres (corrida do `sub` e migração)

Repositório: `runmid-api` (`../runmid-api`), em `main`, sem push. O deploy é decisão do mantenedor, fora da janela de rollout.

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

- [x] **Passo 1 — Pré-condições.**
  - Confirmar se o `DATABASE_URL` de produção usa o endpoint `-pooler` do Neon. Se usar, a migração `CONCURRENTLY` usa `DATABASE_URL_DIRECT`, que é só o nome de um segredo novo, sem valor.
  - Anotar o resultado no `code-summary.md`.
  - Origem: infra R-01; NFR9.9.
- [x] **Passo 2 — Verificar o executor de testes.** `go test ./internal/user/... ./internal/shared/...` passa no estado atual, e o comando fica registrado em `unit-test-instructions.md`.
- [x] **Passo 3 — Dependência.** `golang.org/x/sync` passa de indireta a direta no `go.mod`, para o `singleflight`. Origem: NFR9.2 e review R-03 de nfr-requirements.
- [x] **Passo 4 — Migração do banco** (`InitSchema`, passo separado, com `pg_try_advisory_lock(1002)`). Cria:
  - na tabela `users`, a coluna `apple_user_id TEXT NULL` (BR2.1–BR2.3);
  - o índice parcial único `users_apple_user_id_uq ON users(apple_user_id) WHERE apple_user_id IS NOT NULL` (BR2.4, NFR9.8);
  - os índices `users_lower_email_idx ON users(LOWER(email))` e `users_lower_google_email_idx ON users(LOWER(google_email))`, com `CREATE INDEX CONCURRENTLY` (BR2.2, NFR9.5).

  O `ALTER` roda numa transação com `SET LOCAL lock_timeout = '1s'`. A instância que não pega a trava espera até 60 s a coluna existir antes de abrir a porta (infra R-01 e R-02).
- [x] **Passo 5 — RED: testes da conferência do token** (`internal/appleauth/adapters/verifier_test.go`). Casos:
  - campos ausentes;
  - `alg` diferente de RS256, incluindo `none` e `HS256`;
  - `kid` desconhecido;
  - assinatura inválida;
  - `iss`, `aud`, `exp` (tolerância de 60 s) e `sub` vazio;
  - `nonce` igual ao SHA-256 do nonce cru, comparado em tempo constante.

  Origem: BR1.1–BR1.5, NFR2.1–NFR2.3.
- [x] **Passo 6 — RED: testes do cache de chaves** (`internal/appleauth/adapters/jwks_test.go`, com servidor falso em `httptest`). Casos:
  - 20 pedidos simultâneos geram 1 busca;
  - 50 `kid` inventados em 1 minuto geram 1 busca;
  - Apple fora do ar com o `kid` em memória responde 200;
  - Apple fora do ar sem chave responde 503;
  - `kid` desconhecido com busca bem-sucedida há menos de 60 s responde 401;
  - limite de 5 s por busca.

  Origem: BR1.3, NFR9.2–NFR9.4, NFR4.1.
- [x] **Passo 7 — GREEN: `internal/appleauth/adapters/verifier.go` e `internal/appleauth/adapters/jwks.go`.** Leitor próprio de `auth/keys` (`n`, `e` para `rsa.PublicKey`), `singleflight`, cache de 24 h e `jwt.WithValidMethods([]string{"RS256"})`.
- [x] **Passo 8 — RED: testes da resolução da conta** (`internal/appleauth/usecases/resolve_account_test.go`, com repositório falso). Casos:
  - `sub` conhecido;
  - junção por e-mail verificado e não privado;
  - os 4 casos de não junção;
  - conta nova `apple_<8>` com sufixo numérico quando o nome já existe;
  - `givenName` ignorado num login seguinte.

  Origem: BR2.1–BR2.3, NFR2.4.
- [x] **Passo 9 — GREEN: `internal/appleauth/usecases/resolve_account.go`**, mais `FindByAppleUserID`, `FindByEmailCI` e `SetAppleUserID` em `internal/shared/adapters/user_repository.go`. A gravação de `apple_user_id` nunca troca um valor já existente.
- [x] **Passo 10 — Integração (Postgres de teste): corrida do mesmo `sub` novo.** Duas goroutines geram uma conta só, e as duas respondem 200 com o mesmo id. Origem: BR2.4, NFR4.3.
- [x] **Passo 11 — RED e GREEN: handler `POST /api/v1/auth/apple`** (`internal/appleauth/adapters/handler.go` e `internal/appleauth/adapters/handler_test.go`).
  - Rota pública, com `http.MaxBytesReader` de 16 KB (413) e campos de no máximo 8 KB (400).
  - Respostas: 400 `INVALID_INPUT`, 401 `INVALID_APPLE_TOKEN` e 503 `APPLE_UNAVAILABLE`.
  - Os tokens saem pelo mesmo gerador do login Google: 24 h de acesso e 7 dias de refresh, com os mesmos claims (teste de comparação).
  - Prazo de 5 s para o banco.

  Origem: BR3.1, BR3.4, NFR2.7, NFR2.8, NFR4.2.
- [x] **Passo 12 — Logs.** Uma linha `zerolog` por pedido, com `event=auth_apple`, `result`, `duration_ms`, `keys_fetch` e `sub_hash` (8 caracteres do SHA-256). Um teste captura a saída e garante que nenhum valor enviado aparece. Origem: BR3.3, NFR2.5, NFR8.1, NFR8.4.
- [x] **Passo 13 — RED: testes da revogação na exclusão** (`internal/user/usecases/delete_account_test.go`), conforme a decisão do mantenedor (Change Request: a revogação acontece na exclusão que já existe). Casos:
  - conta com `apple_user_id` e `appleAuthorizationCode` presente: troca o código em `auth/token` e chama `auth/revoke` antes de apagar;
  - falha na troca ou na revogação: a conta é apagada do mesmo jeito, com log `apple_revoke_failed`;
  - sem código ou conta sem Apple: comportamento de hoje.
- [x] **Passo 14 — GREEN: revogação.**
  - O `DELETE /users/me` passa a ler o corpo opcional `{appleAuthorizationCode}` (DTO em `internal/user/adapters/dto.go`).
  - Novo `internal/appleauth/adapters/revoker.go`, que gera o `client_secret` ES256 (JWT com `kid` e `team_id`, validade de 5 min) a partir da chave `.p8`.
  - A chave vem dos segredos `APPLE_SIGNIN_KEY_P8`, `APPLE_SIGNIN_KEY_ID` e `APPLE_TEAM_ID` (só os nomes; os valores ficam no Secret Manager).
  - O fluxo de reautenticação de 5 min (`REAUTH_REQUIRED`) continua igual.
- [x] **Passo 15 — Rota e configuração.**
  - A rota entra no router.
  - Variável `APPLE_BUNDLE_IDS` (`com.br.runmind.app` e `com.br.runmind.app.staging`). Sem ela a rota responde 503 e grava log de configuração ausente.
  - O `Makefile` (`deploy-with-secrets`) ganha os três segredos novos.
  - A nota de deploy diz que a variável e os segredos entram no Cloud Run antes do push (infra).
- [x] **Passo 16 — Teste de carga local.** Script `scripts/load_apple_auth.sh`, com o servidor de chaves falso, para 20 pedidos por segundo. Roda à mão, fora do `go test`. Origem: NFR9.6.
- [x] **Passo 17 — Documentação e rastreio.** Escrever `code-summary.md`, `source-manifest.json` e `traceability.json` em `construction/u3-api-apple/code-generation/`. O `README`/API doc ganha a rota nova.

## Assumptions

- O Passo 14 adiciona três segredos (`APPLE_SIGNIN_KEY_P8`, `APPLE_SIGNIN_KEY_ID`, `APPLE_TEAM_ID`). Eles são exigidos pela revogação que o mantenedor escolheu, a terceira exceção de backend registrada como Change Request.
