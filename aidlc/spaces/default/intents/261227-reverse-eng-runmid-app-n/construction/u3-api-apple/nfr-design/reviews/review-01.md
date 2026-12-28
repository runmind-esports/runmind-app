## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T23:15:46Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/nfr-design/performance-design.md > Migração (`pg_try_advisory_lock(1002)`) | A instância que não pega a trava pula o passo e passa a servir tráfego. Mas o texto só avisa que o índice único pode faltar; a coluna `apple_user_id` também pode ainda não existir (o `ALTER TABLE` é feito pela outra instância), e aí `POST /auth/apple` dá 500 nesses segundos. Hoje `InitSchema` usa `pg_advisory_lock(1001)` bloqueante, então essa janela é nova. | Registrar que a coluna também pode faltar na janela, ou fazer a instância que pulou esperar até a coluna existir (consulta ao catálogo) antes de aceitar tráfego. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/nfr-design/performance-design.md > Migração (`SET lock_timeout = '1s'`) | `SET` de sessão numa conexão do pool continua valendo depois que ela volta ao pool (`db.Conn` + `Close`), e passaria a afetar consultas de outros logins. O texto não diz como isso é desfeito. | Usar `SET LOCAL` dentro de transação (o `ALTER`) ou `RESET lock_timeout` antes de devolver a conexão. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/nfr-design/scalability-design.md > Capacidade (teste de carga) | A meta de p95 ≤ 300 ms é medida contra Postgres local e chaves falsas; isso não valida os 10–60 ms de banco no Neon, que são a parte dominante do orçamento (marcada como [assumption]). | Anotar que o p95 em produção é conferido pelo painel `auth_apple_duration_ms` no primeiro degrau do rollout. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Conferência do `runmid-api` (`user_repository.go`, `router.go`, `postgres.go`, `jwt_claims.go`, `ci.yml`, `Makefile`) | `InitSchema` com `pg_advisory_lock(1001)` e sem índice de e-mail; `FindByEmail` com `LOWER(email)` e `LOWER(google_email)`; pool 25/5; `gin.Logger()` só em desenvolvimento; `GenerateLoginToken` e `GenerateRefreshToken` existem; CI roda `go vet` e `go test -race`; `--max-instances` 10 e 1 | Todas as afirmações do desenho sobre o código batem com o repositório. |
| Achados anteriores R-01 a R-05 do nfr-requirements | Todos tratados: R-01 (401 dentro da janela de 60 s), R-02 (sem limite de taxa, decisão e alerta), R-03 (`x/sync` direta), R-04 (alerta exclui `APPLE_UNAVAILABLE`), R-05 (índices em `LOWER(email)` e `LOWER(google_email)`) | Resolvidos nos desenhos de desempenho, segurança, confiabilidade e observabilidade. |

### Summary

O desenho é implementável e confere com o código real; os achados de requisitos foram todos resolvidos com decisão registrada. Restam três pontos menores na migração e na medição, nenhum bloqueante.
