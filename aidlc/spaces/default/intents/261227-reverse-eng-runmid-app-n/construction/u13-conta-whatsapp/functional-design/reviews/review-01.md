## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:22:57Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u13-conta-whatsapp/functional-design/functional-spec.md > Fluxo 2, passos 4 e 5 | A spec manda enviar `appleAuthorizationCode`, vindo "da reautenticação". Mas o contrato 7 só devolve `Future<bool>` (`reauthenticate()`), então a U13 não recebe o código. Também não diz onde fica o código de um login Apple recente (Session? memória?). A U13 depende só de U1 e U2, e nenhuma delas expõe esse valor. Um dev não consegue implementar a regra "de menos de 5 minutos" sem adivinhar. | Definir como a U13 obtém o código: estender o contrato 7 (por exemplo `ReauthResult{ok, appleAuthorizationCode?, at}`) ou dizer onde a Session guarda o último código e o horário. Ajustar a dependência na U2 e no `DeleteAccountController`. | New |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u13-conta-whatsapp/functional-design/functional-spec.md > Casos de borda, "Conta de Apple sem authorizationCode recente" | O caso diz que a exclusão segue sem o código e "a revogação fica com o servidor". A decisão da U3 é "revogar com novo login", então o servidor não consegue revogar sem o código. Com login Apple recente (menos de 5 min) o servidor devolve 200 sem `REAUTH_REQUIRED`. Aí o código nunca é pedido e a conta some sem revogação, o que a App Store exige. | Para conta Apple, sempre exigir o código antes de excluir: forçar a reautenticação mesmo com login recente, ou bloquear a exclusão sem código. Escrever o caso de borda de acordo. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u13-conta-whatsapp/functional-design/functional-spec.md > Fluxo 2, passo 7 e Máquinas de estados | Se o servidor apagou a conta mas a resposta se perdeu (timeout de 30 s), o "Tentar de novo" recebe 401 sem `REAUTH_REQUIRED`, porque o usuário já não existe. A spec não diz o que a W7 faz nesse caso. | Tratar 401 comum ou 404 na repetição como "já excluída": encerrar a Session e ir para a L3. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u13-conta-whatsapp/functional-design/functional-spec.md > Fluxo 3, passo 2 | O `init-token` pode devolver 503 `WHATSAPP_NOT_CONFIGURED` e 429 `RATE_LIMITED` (conferido em `whatsapp/adapters/handler.go`). A spec trata tudo como "falha" com Tentar de novo. Repetir um 429 imediatamente não ajuda, e um 503 não se resolve com nova tentativa. | Mapear 429 (mensagem de espera, sem retry imediato) e 503 (indisponível) com texto próprio. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u13-conta-whatsapp/functional-design/frontend-components.md > Hierarquia, DeleteAccountScreen (W7) | O contrato 6 lista as rotas `account` e `accountDeleted`, mas não uma rota para a W7. A spec ora fala em tela, ora em "folha" (caso de borda do idioma). A tela ou folha e o seu retorno ao voltar não estão definidos. | Dizer se a W7 é rota própria (e acrescentá-la ao contrato 6) ou folha modal sobre `account`. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u13-conta-whatsapp/functional-design/functional-spec.md > Fluxo 3, passo 3 | A spec pede "número mascarado e data do vínculo". Não diz se a máscara vem do servidor ou é feita no app, nem quais campos `GET /whatsapp/device` devolve. Não abri `deviceResponseFromDomain`, então isso fica como pergunta. | Registrar os campos da resposta e quem aplica a máscara. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Conferência no código do `runmid-api` (`user`, `whatsapp`, `whatsappdevice` handlers) | `DELETE /users/me` e `DELETE /whatsapp/device` exigem login de menos de 5 min e devolvem 401 `REAUTH_REQUIRED`. `init-token` devolve `walink`, com 429 e 503 além do 200. | Os endpoints batem com a spec. O corpo opcional do `DELETE /users/me` ainda não existe, e a decisão atribui essa mudança à U3. |
| Contrato 7 (`contract-summary.md`) | `reauthenticate() -> Future<bool>` | Não carrega o `authorizationCode` (primeiro Major). |

### Summary

Os fluxos de conta e WhatsApp estão cobertos e os endpoints conferem com o código. O ponto frágil é a exclusão de conta Apple: a spec não diz como a U13 obtém o `authorizationCode`, e o caso de borda deixa a exclusão passar sem revogação. Há dois Major e nenhum Critical, então o veredito é READY, mas os dois devem ser corrigidos antes do Code Generation.
