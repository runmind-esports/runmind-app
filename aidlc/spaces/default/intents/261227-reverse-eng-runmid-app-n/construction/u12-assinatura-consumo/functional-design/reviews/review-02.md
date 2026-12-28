## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:03:58Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Fluxo 2, passo 3 e Fluxo 3, passo 3 | O contrato 2 devolve 200 com `status` em `active`, `expired`, `revoked` ou `pending`, mas a spec só trata "200 `active`". Um 200 `expired`, `revoked` ou `pending` não tem comportamento: não se sabe se conclui a compra na loja, se mostra o W4 de sucesso, se repete ou se mostra erro. No restauro, "nenhum 200 com `active`" cobre isso só por exclusão, e a compra nova não. | Definir, para cada `status` de um 200 do `/verify`, se a compra é concluída na loja, qual mensagem aparece e se o tier é relido. Fazer o mesmo para compra e para restauração. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Casos de borda, linha "Tier pago pelo Stripe da web" | A spec diz que o botão vira "Assinatura feita no site" quando o tier vem do Stripe. O `/user/me/tier` não devolve a origem da assinatura (contrato 2: formato atual, sem mudança), então o app não tem como saber que veio do Stripe. O comportamento não é implementável como escrito. | Dizer de onde vem a origem (campo do tier ou outra fonte do contrato) e fazer a U4 prever esse campo. Se não houver, tirar esse caso e dizer o que "Gerenciar assinatura" faz quando a loja não tem a assinatura. | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Fluxo 2, passos 3 e 4; máquina de estados da compra, estado Recusada | Uma compra recusada com 422 não é concluída na loja. Pela regra do passo 4, toda compra não concluída volta no fluxo de compras a cada abertura do app e vai de novo ao `/verify`. Assim, uma compra com `INVALID_RECEIPT` ou `PURCHASE_OWNED_BY_OTHER_ACCOUNT` volta a cada abertura, recebe 422 de novo e mostra o erro sem fim. A spec só diz que "a loja a reembolsa sozinha". | Definir o que o app faz com uma transação já recusada: parar de reenviar, ou limitar as repetições, e dizer se o erro aparece de novo a cada abertura. Dizer também quando a transação é concluída ou ignorada. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Fluxo 3, passo 3 | Com várias transações restauradas, a spec não diz qual resultado vale quando há um 200 `active` e também um 422 `PURCHASE_OWNED_BY_OTHER_ACCOUNT`, ou 422 e falha de rede. | Definir a ordem de precedência entre sucesso, outra conta, falha e nenhuma. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Rastreio, linha AC9.1.3 | O texto de AC9.1.3 em `stories.md` ainda pede restauração automática no primeiro login. O ADR-008 tirou essa parte, mas a linha de rastreio marca AC9.1.3 como coberta sem registrar a parte removida. | Anotar no rastreio que a parte automática de AC9.1.3 saiu pelo ADR-008 e que só o restauro manual é coberto. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Fluxo 5, passo 4 | O código promocional é colocado na URL `https://play.google.com/redeem?code=<código>` sem dizer que precisa de codificação. Também não diz qual 401 ou 5xx do `/promo-codes/validate` além do caso de rede é tratado. | Dizer que o código é codificado na URL e listar as respostas de erro tratadas, além de 400 e 404. | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Casos de borda, "Tier pago pelo Stripe da web" | A distinção entre Stripe e loja depende de `customerId` vazio nas linhas das lojas. Isso é um fato da U4 que o contrato 2 não registra. | Na implementação, confirmar com a U4 que `CustomerID` fica vazio nas linhas validadas pelas lojas. | New |

> R-01 Reviewer note: Fluxo 2 passo 3 define `active`, `pending`, `expired`/`revoked`, com mensagem, conclusão na loja e releitura do tier.

> R-02 Reviewer note: O caso de borda usa `customerId` de `/user/me/tier`. Confirmado em `plan.go` (`json:"customerId,omitempty"`) e em `TierFromSubscription`. Depende de a U4 deixar `CustomerID` vazio nas linhas das lojas.

> R-03 Reviewer note: O 422 agora é concluído no iOS e entra numa lista local de recusadas no Android. O estado Recusada sai da fila.

> R-04 Reviewer note: A precedência dos resultados da restauração está numerada (Fluxo 3, passo 3).

> R-05 Reviewer note: O rastreio de AC9.1.3 registra a parte removida pelo ADR-008.

> R-06 Reviewer note: O código vai codificado na URL, e os erros tratados do `/validate` estão listados, com um fallback genérico.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Verificação do backend (`plan.go`) | `customerId` existe como campo JSON `omitempty` | A premissa de R-02 se sustenta no código atual. |

### Summary

Os seis achados anteriores foram tratados e a especificação já dá para implementar sem perguntar ao arquiteto. Resta um ponto menor, a premissa sobre `customerId` nas linhas das lojas, que pertence à U4.
