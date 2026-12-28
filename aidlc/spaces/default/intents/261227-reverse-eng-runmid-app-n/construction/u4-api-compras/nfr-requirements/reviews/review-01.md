## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:42:56Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u4-api-compras/nfr-requirements/security-requirements.md > NFR2.4 (with scalability-requirements.md > NFR9.13 and performance-requirements.md > NFR9.8) | A regra "uma conta só por assinatura" só tem garantia contra corrida quando os dois pedidos têm o mesmo `store_transaction_id` (índice único). No Android o `ownership_key` é o `purchaseToken` e o `store_transaction_id` é o `orderId`, que muda a cada renovação. Duas contas diferentes enviando o mesmo token com `orderId` diferentes, ao mesmo tempo, passam as duas na checagem de posse, e o índice de `(platform, ownership_key)` do NFR9.8 não é único. O teste de NFR4.4 e NFR9.13 cobre só o mesmo pedido duplicado. | Dizer como a posse é imposta sob concorrência (por exemplo, trava consultiva por `ownership_key` ou checagem e gravação na mesma transação com `SELECT ... FOR UPDATE`) e acrescentar um teste com duas contas, o mesmo token e `orderId` diferentes. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u4-api-compras/nfr-requirements/security-requirements.md > Riscos aceitos (segredo faltando) | Um segredo das lojas faltando, ou rotacionado errado, impede o `runmid-api` inteiro de subir (login, Stripe, tier), não só as compras. O risco foi aceito sem tratar a janela de rollout, em que o `project.md` proíbe deploy de backend, e uma rotação da chave `.p8` ou da conta de serviço do Play exigiria uma nova revisão. | Registrar o procedimento de rotação de segredos e a regra para a janela de rollout (por exemplo, rotacionar só antes da janela). | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u4-api-compras/nfr-requirements/security-requirements.md > NFR2.10 | Só há limite de tamanho de corpo. Não há limite de taxa por conta no `/verify` (cada pedido faz até 2 chamadas à loja) nem nas rotas públicas, onde a conferência de assinatura custa CPU numa instância de 1 CPU. | Registrar a decisão: aceitar sem limite de taxa na v1 ou definir um teto simples. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u4-api-compras/nfr-requirements/traceability.json > coverage NFR7 e NFR8 | Os IDs NFR7.x e NFR8.x da U4 (janela de deploy e logs) reaproveitam os números de NFR7 (critério de rollout) e NFR8 (Sentry) do inception com outro significado, e o `traceability.json` marca esses dois como OK. | Renomear os IDs locais ou anotar no `traceability.json` que o significado é local da U4. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| go.mod conferido | Go 1.25.0, `golang-jwt/jwt/v5` e `golang.org/x/oauth2` diretos; `golang.org/x/sync` indireta | As decisões de tecnologia batem com o código; o `singleflight` passa a ser import direto. |
| `GetActiveByUserID` | Sem filtro de fonte, conta `active` e `canceled` não vencidos | A afirmação de NFR7.2 (volta atrás sem mudar o esquema) está correta. |

### Summary

O pacote é sólido e verificável, com as afirmações sobre o código conferidas. O único ponto de peso é a corrida de posse entre contas no Android (NFR2.4), que não tem imposição definida. Há um Major e três Minor, então READY.
