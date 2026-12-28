## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:02:14Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Fluxo 2, passo 3 e Fluxo 3, passo 3 | O contrato 2 devolve 200 com `status` em `active`, `expired`, `revoked` ou `pending`, mas a spec só trata "200 `active`". Um 200 `expired`, `revoked` ou `pending` não tem comportamento: não se sabe se conclui a compra na loja, se mostra o W4 de sucesso, se repete ou se mostra erro. No restauro, "nenhum 200 com `active`" cobre isso só por exclusão, e a compra nova não. | Definir, para cada `status` de um 200 do `/verify`, se a compra é concluída na loja, qual mensagem aparece e se o tier é relido. Fazer o mesmo para compra e para restauração. | New |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Casos de borda, linha "Tier pago pelo Stripe da web" | A spec diz que o botão vira "Assinatura feita no site" quando o tier vem do Stripe. O `/user/me/tier` não devolve a origem da assinatura (contrato 2: formato atual, sem mudança), então o app não tem como saber que veio do Stripe. O comportamento não é implementável como escrito. | Dizer de onde vem a origem (campo do tier ou outra fonte do contrato) e fazer a U4 prever esse campo. Se não houver, tirar esse caso e dizer o que "Gerenciar assinatura" faz quando a loja não tem a assinatura. | New |
| R-03 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Fluxo 2, passos 3 e 4; máquina de estados da compra, estado Recusada | Uma compra recusada com 422 não é concluída na loja. Pela regra do passo 4, toda compra não concluída volta no fluxo de compras a cada abertura do app e vai de novo ao `/verify`. Assim, uma compra com `INVALID_RECEIPT` ou `PURCHASE_OWNED_BY_OTHER_ACCOUNT` volta a cada abertura, recebe 422 de novo e mostra o erro sem fim. A spec só diz que "a loja a reembolsa sozinha". | Definir o que o app faz com uma transação já recusada: parar de reenviar, ou limitar as repetições, e dizer se o erro aparece de novo a cada abertura. Dizer também quando a transação é concluída ou ignorada. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Fluxo 3, passo 3 | Com várias transações restauradas, a spec não diz qual resultado vale quando há um 200 `active` e também um 422 `PURCHASE_OWNED_BY_OTHER_ACCOUNT`, ou 422 e falha de rede. | Definir a ordem de precedência entre sucesso, outra conta, falha e nenhuma. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Rastreio, linha AC9.1.3 | O texto de AC9.1.3 em `stories.md` ainda pede restauração automática no primeiro login. O ADR-008 tirou essa parte, mas a linha de rastreio marca AC9.1.3 como coberta sem registrar a parte removida. | Anotar no rastreio que a parte automática de AC9.1.3 saiu pelo ADR-008 e que só o restauro manual é coberto. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u12-assinatura-consumo/functional-design/functional-spec.md > Fluxo 5, passo 4 | O código promocional é colocado na URL `https://play.google.com/redeem?code=<código>` sem dizer que precisa de codificação. Também não diz qual 401 ou 5xx do `/promo-codes/validate` além do caso de rede é tratado. | Dizer que o código é codificado na URL e listar as respostas de erro tratadas, além de 400 e 404. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Leitura cruzada com contract-summary.md (contratos 2, 6, 9, `/mana/*`) | Os endpoints e as rotas existem; `status` do `VerifyResponse` tem quatro valores | Os três Major vêm de comportamento que o contrato admite e a spec não cobre |
| Leitura de `handler.go` de promo-codes | Os códigos de erro e os status 400 e 404 conferem com o Fluxo 5 | Sem divergência |

### Summary

A spec cobre os fluxos felizes e os contratos conferem, mas três lacunas de implementação bloqueiam: os status de 200 que não são `active`, a origem Stripe que o tier não informa e a compra recusada que volta sem fim. Tratar esses pontos deixa a unidade pronta para ser construída.
