## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T19:33:21Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/contract-design/contract-summary.md > Contrato 2 (verify) e Contrato 3 (webhooks) | O pedido de `verify` não traz nada que ligue a compra ao usuário da loja (`appAccountToken` na Apple, `obfuscatedExternalAccountId` no Google) nem o `originalTransactionId`. As notificações das lojas (contrato 3) chegam sem JWT do RunMind e só trazem os identificadores da loja. Sem esse vínculo gravado no `verify`, o backend não sabe de qual conta renovar, cancelar ou reembolsar. A Apple também troca o `transactionId` a cada renovação, então a chave de idempotência do `verify` não serve de elo com o webhook. | Definir como o `verify` registra o vínculo conta-assinatura (campo no pedido ou derivado do `originalTransactionId` e do `purchaseToken`) e como o webhook localiza o usuário. Dizer qual identificador é a chave de idempotência em renovações. | New |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/contract-design/contract-summary.md > Contrato 1 (`/auth/apple`) | O contrato não diz o que acontece quando o e-mail da Apple, inclusive o relay privado, bate com uma conta Google ou Strava existente. Também não diz qual identificador estável (`sub`) identifica a conta. O `/auth/google` do backend atual cria ou acha o usuário sem `state`, então a regra de vínculo precisa estar escrita. `authorizationCode` é obrigatório, mas o contrato não diz para que serve (troca por refresh token da Apple, necessária para revogar na exclusão de conta). Não há resposta de erro para conta já existente ou conflito. | Registrar a regra de achar ou criar conta e de vínculo por `sub`. Dizer se o `authorizationCode` é trocado e guardado para revogação na exclusão de conta (FR de exclusão). Acrescentar o erro de conflito, se houver. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/contract-design/contract-summary.md > Contrato 2, respostas | Faltam casos do `verify`: a mesma `transactionId` já ligada a outro usuário (conta trocada ou fraude) e a coexistência com assinaturas Stripe da web (o `/user/me/tier` agrega as duas fontes?). O 200 idempotente só vale para o mesmo usuário. | Acrescentar um erro para compra ligada a outra conta (por exemplo 409) e dizer qual fonte prevalece quando há Stripe e loja ao mesmo tempo. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/contract-design/contract-summary.md > Regras de dono e de mudança | Não há ordem de entrega entre backend e app. U3 e U4 mexem no `runmid-api`, e C-O2 proíbe deploy de backend durante o rollout escalonado. Isso significa que os dois endpoints novos e os dois webhooks precisam estar no ar e conferidos antes do primeiro envio ao Internal. Os webhooks também precisam ser configurados nos consoles das lojas. | Registrar a precondição: deploy de U3 e U4 e configuração dos webhooks antes da etapa Internal, e backend congelado depois dela. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/contract-design/contract-summary.md > Contrato 5 | O backend (`google_callback.go`) trata login como "sem `state`". Por isso o app só consegue exigir um fluxo pendente em andamento. Ele não consegue provar que o retorno veio do seu próprio navegador. O risco aceito está escrito, mas o mesmo `runmind://` também serve ao retorno da web (`runmind://` do HTML intermediário) e não há regra para chegada de link com fluxo pendente de outro provedor. | Dizer que um link de Google com fluxo pendente de outro `purpose` ou provedor é descartado. Se for útil, confirmar o risco com o responsável pelo produto no portão. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/contract-design/contract-summary.md > Open questions | Duas dúvidas bloqueiam o contrato 4 e a U2 (o `redirect_uri` do Garmin e o client ID do Strava de produção divergente). Elas estão registradas, mas sem dono nem prazo. | Atribuir um responsável e marcar que as duas precisam fechar antes do Functional Design de U2, U5 e U6. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Nenhuma ferramenta de validação declarada | N/A | Conferi à mão no código: `google_callback.go` (retorno `runmind://oauth/callback` sem `state` no login), `garmin/adapters/dto.go` (`code`, `codeVerifier`, `redirectUri`), `subscription/adapters/handler.go` (`/subscriptions/user/me/tier` existe; só há webhook Stripe), `REAUTH_REQUIRED` em `whatsappdevice` e `/mana/status` e `/mana/history` no chat-agent. Tudo confere com o que o resumo afirma. |

### Summary

O resumo cobre as 10 fronteiras do mapa de integração, os formatos existentes conferem com o código, e as restrições C-T1, C-T3 e C-O2 estão respeitadas. Os dois pontos Major (vínculo conta-compra entre `verify` e webhooks, e regra de conta do Apple) são lacunas de especificação que o Functional Design de U3 e U4 pode fechar, e o gate deve decidir se quer fechá-las já aqui.
