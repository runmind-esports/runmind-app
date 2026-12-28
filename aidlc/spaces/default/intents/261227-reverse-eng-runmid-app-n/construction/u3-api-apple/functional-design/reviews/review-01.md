## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T21:47:09Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/functional-design/functional-spec.md > Máquina de estados (último parágrafo) e Fora do escopo; rules.md > BR3.2 e BR3.4 | A decisão Q3 manda revogar o acesso na Apple ao excluir a conta, usando o authorizationCode de um login novo. Mas a revogação é uma chamada do servidor à Apple (troca do código por token e chamada de revogação, com client secret assinado pela chave da Apple). O app não pode fazer isso. A U3 recebe o authorizationCode e o descarta (BR3.2), BR3.4 só cita as credenciais da Apple "se um dia forem usadas", e o contrato 1 só tem `/auth/apple`. Nenhuma unidade tem um endpoint ou caso de uso no servidor para essa revogação. C-T1 limita o backend a duas exceções, então a U13 não pode criar uma terceira sem decisão. Hoje o requisito da App Store fica sem dono no servidor. | Decidir e registrar quem faz a revogação no servidor. Ou a U3 troca o authorizationCode por um token da Apple e guarda o que for preciso para revogar (isso muda BR3.2). Ou o endpoint de exclusão que a U13 chama revoga no servidor, e isso entra como parte da exceção Apple de C-T1 com contrato próprio. Alinhar BR3.2 e BR3.4 com essa decisão. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/functional-design/rules.md > BR2.2 e BR2.3; functional-spec.md > Erros e casos de borda | Quando a conta do e-mail já tem outro `apple_user_id`, a regra manda criar conta nova com o e-mail verificado. Se a coluna `email` for única no banco, a criação falha e a spec não diz o que responder. A busca "sem diferença de maiúsculas" também exige consulta própria, porque o `FindByEmail` que o Google usa hoje (`internal/googlehealth/usecases/exchange_token.go`) não é descrito como case-insensitive. | Dizer se a conta nova nesse caso nasce com ou sem e-mail, ou qual erro volta. Registrar que a U3 precisa de uma busca por e-mail case-insensitive, nova ou reaproveitada. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u3-api-apple/functional-design/rules.md > BR2.4 e BR2.3 | BR2.4 trata só a colisão do `apple_user_id`. A colisão simultânea do `username` `apple_<8>` (dois subs com os mesmos 8 primeiros caracteres) e o novo `apple_user_id` único numa tabela com dados já em produção (migração, índice parcial ignorando vazios) não têm regra de tratamento. | Acrescentar uma linha: repetir a criação com novo sufixo de `username` em colisão, e registrar que a coluna é criada anulável com índice único que ignora nulos. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| sensor-traceability | Não executado | Sobrescreveria o traceability.json produzido. A conferência manual mostrou BR1.1 a BR3.4 em rules.md, todos citados em AC2.1.3, e os outros ACs de US2.1 como N/A com destino nomeado. Sem divergência. |

### Summary

A spec cobre bem o fluxo de login, a validação do token, a junção por e-mail verificado e a concorrência, e bate com o padrão do Google/Garmin que já existe no runmid-api. A lacuna relevante é que a revogação na Apple (Q3) não tem dono no servidor. Isso deve ser resolvido antes ou no início da U13, mas não impede construir o login da U3.
