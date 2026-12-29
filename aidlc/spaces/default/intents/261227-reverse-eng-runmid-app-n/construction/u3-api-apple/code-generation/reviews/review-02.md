## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-28T01:41:00Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | runmid-api/Makefile > alvo `deploy-with-secrets` (`--set-secrets`) e comentário sobre `DATABASE_URL_DIRECT` | O alvo usa `--set-secrets` com lista fechada, que substitui todos os segredos do serviço. `DATABASE_URL_DIRECT` não está na lista. O comentário manda criá-lo e incluí-lo no serviço quando o `DATABASE_URL` usa `-pooler`. Um `make deploy-with-secrets` posterior o apagaria. Sem ele, `runAppleSchemaStep` usaria o endpoint pooler. O advisory lock de sessão e o `CREATE INDEX CONCURRENTLY` não são confiáveis nesse endpoint, e a falha é `Fatal` na subida. | Acrescentar `DATABASE_URL_DIRECT=DATABASE_URL_DIRECT:latest` a `--set-secrets`, ou documentar que o alvo não deve ser usado depois de criar o segredo. Ou então fazer o passo falhar com mensagem clara quando o host termina em `-pooler` e não há `DATABASE_URL_DIRECT`. | Resolved (reviewer) |
| R-02 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/code-generation/code-summary.md > Decisões e desvios (monitoramento) | Métricas, alertas e painel (NFR8.2, NFR8.3, `ops/monitoring/u3/`) não foram gerados. A unidade vai a produção só com a linha de log `auth_apple`, sem alerta sobre 401/503 ou sobre `apple_revoke_failed`. O desvio está declarado, mas as NFRs seguem sem cobertura. | Registrar como item pendente com responsável antes do deploy, ou gerar as definições de log-based metrics e alertas. | Unresolved |
| R-03 | Minor | runmid-api/internal/appleauth/account_resolver.go > `freeUsername` e `Create` | A busca de sufixo faz uma consulta por candidato (`UsernameExists`) e não é atômica. Duas criações concorrentes com o mesmo prefixo de `sub` podem escolher o mesmo username. Se `username` tiver restrição única, isso vira 500 em vez de nova tentativa. O 23505 só é tratado para o índice de `apple_user_id`. | Tratar o 23505 do username em `Create` com nova tentativa do sufixo, ou confirmar que o prefixo de 8 caracteres do `sub` torna a colisão desprezível e registrar isso. | Unresolved |
| R-04 | Minor | runmid-api/internal/appleauth/account_resolver.go > ramo em que o e-mail pertence a uma conta que já tem outro `apple_user_id` | Nesse ramo a conta nova é criada com `newUser.Email = claims.Email`, igual ao e-mail da conta existente. Se `users.email` tiver índice único ou a busca por e-mail assumir unicidade, isso gera 500 ou lookups ambíguos. | Deixar o e-mail vazio nesse caso, ou cobrir o cenário com teste e decisão registrada. | Unresolved |
| R-05 | Minor | runmid-api/cmd/api/main.go > `googleKeys := appleauthAdapters.NewKeyCache(...)` (cerca da linha 613) | A validação de compras do Google (u4) reutiliza o `KeyCache` e o erro `ErrUnknownKID` do módulo `appleauth`. Isso cria um acoplamento entre módulos e deixa o cache genérico preso ao namespace Apple. A direção das dependências dentro do `appleauth` está correta; o ponto é o reuso externo. | Quando conveniente, mover o cache JWKS genérico para `internal/shared` ou documentar o reuso como decisão aceita. Não bloqueia a u3. | New |

> R-01 Reviewer note: O `--set-secrets` do `deploy-with-secrets` no Makefile agora inclui `DATABASE_URL_DIRECT=DATABASE_URL_DIRECT:latest`, e o comentário explica a lista fechada. Um novo deploy não apaga mais o segredo.

> R-02 Reviewer note: Métricas, alertas e painel (NFR8.2/8.3) continuam sem geração. Não bloqueia.

> R-03 Reviewer note: `freeUsername` em `internal/appleauth/usecases/resolve_account.go` continua com uma consulta por candidato e sem atomicidade. `Create` só trata `ErrAppleUserIDTaken`; um conflito de username não tem nova tentativa. O sufixo aleatório de 8 caracteres só cobre o esgotamento.

> R-04 Reviewer note: No ramo "o e-mail pertence a uma conta com outro `apple_user_id`", a conta nova ainda recebe `Email = claims.Email` quando `EmailVerified`. O e-mail fica duplicado entre duas contas.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `go test ./internal/appleauth/... ./internal/user/... -count=1` | PASS: adapters, domain, usecases do `appleauth` e adapters/usecases do `user` ok | O comportamento declarado foi preservado. O `ports` não tem testes, o que é esperado, pois só declara interfaces. |
| `go vet ./...` | Sem saída (limpo) | Sem problemas de compilação ou de vet na reorganização. |
| Direção das dependências (leitura dos imports) | `domain` não importa nada interno além de `shared/domain`; `ports` importa `domain`; `usecases` importa `domain` e `ports`; `adapters` implementa `ports`; `main.go` faz a montagem | Dependências apontam para dentro, sem ciclos. O layout `domain/ports/usecases/adapters` segue o dos outros módulos (por exemplo `user`). |
| Verificação de comportamento | `SignIn` devolve `*SignInError` com estágio (verify, resolve, resolve_timeout, tokens). `RevokeGrant` rejeita código vazio sem chamar a Apple. A decisão de não bloquear a exclusão está em `user/usecases/delete_account.go`. `AppleRevoker` em `user/ports/deps.go` é uma porta estreita. O log `auth_apple` usa só `sub_hash`. | Equivalente ao que a iteração 1 declarou. Não foi encontrada regressão. |

### Summary

A reorganização em clean architecture está consistente: dependências para dentro, a lógica de login no caso de uso e o log mantendo só `sub_hash`. Os testes e o `vet` passam. O R-01 (Major) foi corrigido, e restam R-02, R-03 e R-04 como Minor, sem bloquear.
