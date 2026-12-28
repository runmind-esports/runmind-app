## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:35:52Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/nfr-requirements/performance-requirements.md > NFR9.3 | NFR9.3 limita a busca por `kid` desconhecido a uma por minuto, mas BR1.2 diz "no máximo uma busca por pedido". Com a regra do NFR, uma rotação real de chave da Apple dentro de 1 min depois da última busca devolve 401 em vez de recuperar, e isso conflita com BR1.3 (que prevê 503). | Alinhar BR1.2 e NFR9.3 e dizer qual resposta sai quando o `kid` é desconhecido dentro da janela de 1 min (401 ou 503). | New |
| R-02 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/nfr-requirements/security-requirements.md > NFR2.7 e tabela de ameaças | A ameaça "Abuso da rota pública" só tem como controle o limite de corpo (16 KB). Não há limite de taxa por IP nem decisão registrada de não ter. Também não existe `MaxBytesReader` no `runmid-api` hoje (busca em `internal/` sem resultado), então o limite é código novo. | Registrar que o limite de taxa fica de fora do MVP (ou o do Cloud Run/WAF, se houver), e dizer onde o limite de corpo é aplicado (middleware da rota). | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/nfr-requirements/tech-stack-decisions.md > "Busca única" | Afirma que não há dependência nova, mas `golang.org/x/sync` está como `// indirect` no `go.mod` (v0.19.0) e nenhum código usa `singleflight` ainda. Usá-lo exige promover a dependência a direta. | Anotar que `x/sync` passa de indirect para direta (`go mod tidy`). | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/nfr-requirements/observability-requirements.md > NFR8.3 vs reliability-requirements.md > NFR7.3 | NFR7.3 exclui 503 `APPLE_UNAVAILABLE` do SLO, mas o alerta de NFR8.3 dispara com 5xx > 5%, que inclui esse 503. O mesmo evento conta como falha num lugar e não conta no outro. | Dizer se o alerta de 5xx exclui `APPLE_UNAVAILABLE`, já que ele tem alerta próprio. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/nfr-requirements/performance-requirements.md > NFR9.5 | O NFR diz que a consulta por e-mail usa "o índice já existente de e-mail", mas BR2.2 pede comparação sem diferença de maiúsculas. Um `lower(email)` não usa um índice comum em `email`. Não verifiquei o esquema atual (não está no escopo passado). | Conferir o índice real de `users.email` e, se preciso, incluir índice em `lower(email)` na migração ou normalizar na comparação. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Conferência do `go.mod` do runmid-api | Go 1.25.0, gin v1.11.0, golang-jwt/jwt/v5 v5.3.0, zerolog v1.34.0, x/sync indirect | As decisões de tecnologia batem com o repositório; só o `x/sync` precisa ser promovido. |
| traceability.json | NFR1 a NFR10 todos cobertos ou N/A com motivo | Consistente com os arquivos de requisitos. |

### Summary

Os requisitos são mensuráveis, cada um com forma de verificar, e conversam com as regras BR1.1 a BR3.4 e com o `go.mod` real. Há só inconsistências menores (rate de busca de chaves, alerta versus SLO, limite de taxa não decidido), nenhuma que bloqueie a construção.
