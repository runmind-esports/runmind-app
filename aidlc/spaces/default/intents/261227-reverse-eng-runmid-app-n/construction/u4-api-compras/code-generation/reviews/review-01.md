## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-28T01:38:29Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | runmid-api@checkout/cmd/api/main.go > buildStorePurchases; runmid-api@checkout/internal/storepurchase/adapters/wiring.go > Build (RequireAll) | Em produção, qualquer credencial de loja ausente faz `logger.Fatal` no arranque. O CI do `runmid-api` só troca a imagem. As mudanças da u3 e da u4 estão no mesmo `main` sem commit, então o push da u3 carrega o código da u4. Se os 5 segredos e as 3 env vars não existirem antes (`make store-config`), a nova revisão não sobe. A revisão anterior continua servindo, então o dano é contido, mas a u3 não consegue ir sozinha. O `code-summary.md` e o `Makefile` já citam `store-config`, mas não dizem que isso também trava a u3. | Registrar no `code-summary.md` e no comentário do `Makefile` que `make store-config` (com os segredos criados) é pré-requisito do push da u3. Como alternativa, fazer o push da u3 antes de a u4 entrar na árvore. | New |
| R-02 | Minor | runmid-api@checkout/internal/storepurchase/adapters/ownership_test.go > TestConcurrentOwnership_* e TestOwnership_ReleasedWhen* | Na minha execução os testes de concorrência da posse (advisory lock, sem deadlock com `linkedPurchaseToken`, posse liberada) foram PULADOS por falta de `TEST_DATABASE_URL`. Cobertura de `adapters`: 79,5% (`domain` 84,7%, `usecases` 84,8%). O caminho `pg_advisory_xact_lock` e as consultas SQL (`GetActiveByUserID` com desempate Stripe primeiro) só foram lidos, não executados. | Antes do deploy, rodar o comando 2 do `unit-test-instructions.md` com `-race` contra um Postgres local e citar o resultado no Build and Test. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `go test ./internal/storepurchase/... ./internal/subscription/... -count=1` | PASS (adapters, domain, usecases, subscription/adapters, subscription/domain) | Os testes sem banco passam. Os testes com Postgres são pulados (ver achado 2). |
| `go vet ./...` | Sem saída (limpo) | Sem avisos. |
| `go test ... -cover` | adapters 79,5%, domain 84,7%, usecases 84,8% | A meta de 80% está no piso. Os testes com banco pulados puxam `adapters` para baixo. |

### Summary

A implementação segue o layout `domain/ports/usecases/adapters`, com os pontos pedidos conferidos no código. A cadeia JWS vai até a Apple Root CA G3 (datas, OIDs, ES256). O OIDC do Pub/Sub confere iss, aud, email verificado e exp. O acknowledge do Play usa subscriptionsv2. A posse roda sob advisory lock, com 422 `PURCHASE_OWNED_BY_OTHER_ACCOUNT`. A notificação é idempotente via `RegisterNotification`. O `InitSchema` só cria tabelas. O `GetActiveByUserID` mantém o Stripe primeiro no desempate de tier. O `deploy-with-secrets` preserva a lista anterior de segredos e de variáveis, e os segredos novos têm versão fixa. Só encontrei duas ressalvas menores, ambas operacionais, e nenhuma bloqueia.
