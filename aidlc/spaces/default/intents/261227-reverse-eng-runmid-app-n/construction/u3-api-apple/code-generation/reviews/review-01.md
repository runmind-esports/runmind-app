## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-28T00:42:00Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | runmid-api/Makefile > alvo `deploy-with-secrets` (`--set-secrets`) e comentário sobre `DATABASE_URL_DIRECT` | O alvo usa `--set-secrets` com lista fechada, que substitui todos os segredos do serviço. `DATABASE_URL_DIRECT` não está na lista. O comentário manda criá-lo e incluí-lo no serviço quando o `DATABASE_URL` usa `-pooler`. Um `make deploy-with-secrets` posterior o apagaria. Sem ele, `runAppleSchemaStep` usaria o endpoint pooler. O advisory lock de sessão e o `CREATE INDEX CONCURRENTLY` não são confiáveis nesse endpoint, e a falha é `Fatal` na subida. | Acrescentar `DATABASE_URL_DIRECT=DATABASE_URL_DIRECT:latest` a `--set-secrets`, ou documentar que o alvo não deve ser usado depois de criar o segredo. Ou então fazer o passo falhar com mensagem clara quando o host termina em `-pooler` e não há `DATABASE_URL_DIRECT`. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/code-generation/code-summary.md > Decisões e desvios (monitoramento) | Métricas, alertas e painel (NFR8.2, NFR8.3, `ops/monitoring/u3/`) não foram gerados. A unidade vai a produção só com a linha de log `auth_apple`, sem alerta sobre 401/503 ou sobre `apple_revoke_failed`. O desvio está declarado, mas as NFRs seguem sem cobertura. | Registrar como item pendente com responsável antes do deploy, ou gerar as definições de log-based metrics e alertas. | New |
| R-03 | Minor | runmid-api/internal/appleauth/account_resolver.go > `freeUsername` e `Create` | A busca de sufixo faz uma consulta por candidato (`UsernameExists`) e não é atômica. Duas criações concorrentes com o mesmo prefixo de `sub` podem escolher o mesmo username. Se `username` tiver restrição única, isso vira 500 em vez de nova tentativa. O 23505 só é tratado para o índice de `apple_user_id`. | Tratar o 23505 do username em `Create` com nova tentativa do sufixo, ou confirmar que o prefixo de 8 caracteres do `sub` torna a colisão desprezível e registrar isso. | New |
| R-04 | Minor | runmid-api/internal/appleauth/account_resolver.go > ramo em que o e-mail pertence a uma conta que já tem outro `apple_user_id` | Nesse ramo a conta nova é criada com `newUser.Email = claims.Email`, igual ao e-mail da conta existente. Se `users.email` tiver índice único ou a busca por e-mail assumir unicidade, isso gera 500 ou lookups ambíguos. | Deixar o e-mail vazio nesse caso, ou cobrir o cenário com teste e decisão registrada. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `go -C /Users/douglas.mesquita/Documents/runmid/runmid-api test ./internal/appleauth/... ./internal/user/... -count=1` | PASS: appleauth, user/adapters e user/usecases `ok`; user/ports sem testes | Os testes da unidade passam. O resumo cita 87,9% de cobertura no appleauth e eu não a reexecutei. |
| `go -C /Users/douglas.mesquita/Documents/runmid/runmid-api vet ./...` | PASS, sem saída | Sem avisos de vet no módulo inteiro. |

Verificações dos pontos pedidos:
- **Segredos hardcoded:** a busca por `PRIVATE KEY` e por JWTs nos arquivos não-teste do appleauth, em `scripts/`, `.env.example`, `Makefile` e `README.md` não achou nada. Os segredos entram só por Secret Manager e variáveis de ambiente.
- **Logs:** o log do handler usa apenas `sub_hash` (8 hex), `user_id`, `reason` e `error_kind`. A revogação loga `apple_revoke_failed` sem o código nem a mensagem do erro.
- **Exclusão de conta:** `revokeApple` não devolve erro e a exclusão segue mesmo com falha de revogação. Corpo malformado responde 400 antes de apagar qualquer coisa.
- **Corrida de `sub` novo:** `SetAppleUserID` só grava com `apple_user_id IS NULL`. O 23505 do índice único vira `ErrAppleUserIDTaken`, e o resolvedor relê a conta pelo `sub` (BR2.4).
- **Migração:** `pg_try_advisory_lock(1002)` numa conexão fixa, `SET LOCAL lock_timeout`, três tentativas, índices `CONCURRENTLY` e refazimento de índice inválido estão corretos. Roda antes de `ListenAndServe` e é `Fatal` em caso de falha. A ressalva está no achado Major acima.
- **Desvios declarados:** o 503 sem `APPLE_BUNDLE_IDS` (o plano aprovado prevaleceu sobre a infra), o `TEST_DATABASE_URL` e o `UsernameExists` não comprometem o contrato. O custo de uma consulta extra só na criação de conta é aceitável, dado o p95 medido de 4,6 ms contra o limite de 300 ms.
- **Manifesto:** os arquivos alterados (appleauth, user, shared, config, main, Makefile, README, `.env.example`, `go.mod`, `scripts/`) pertencem à unidade. Os demais itens não rastreados do repositório (`.agents/`, `.claude/`, `.junie/`, `.qwen/`, CSV, PDF, `.tex`, HTML, `.planning/`, `skills-lock.json`) são do ambiente e não aparecem na unidade.

### Summary

A implementação segue o contrato e as regras: JWKS com cache e `singleflight`, verificação RS256 com `aud` e nonce, resolução de conta com tratamento de corrida, revogação best-effort na exclusão e migração com lock e índices `CONCURRENTLY`. Testes e vet passam. O principal risco é operacional: o `deploy-with-secrets` pode apagar `DATABASE_URL_DIRECT`, o que derrubaria a subida em produção se o `DATABASE_URL` usar `-pooler`. Há ainda a ausência de monitoramento e duas bordas de unicidade. Nenhum item é Critical e há apenas 1 Major, então o veredito é READY.
