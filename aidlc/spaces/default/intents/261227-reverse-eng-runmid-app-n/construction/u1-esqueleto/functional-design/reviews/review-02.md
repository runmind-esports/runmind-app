## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T19:58:11Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/functional-design/functional-spec.md > seção 2 passo 4, R13 e seção 5 (diagrama de estados) | Toda falha de renovação encerra a sessão e apaga os tokens, sem separar falha transitória (`noConnection`, `timeout`, 5xx do `cara-cracha`) de recusa real do refresh token. Um corredor com o access token vencido que abre o app sem rede, ou perde o sinal durante um 401, é deslogado e vê "Sua sessão terminou". O estado `refreshing` também não tem saída para falha transitória. Isso contradiz AC2.1.5 (fechar e reabrir mantém a sessão) e a regra da seção 6 de que nenhuma tela fica sem saída. | Definir quais resultados do refresh encerram a sessão (recusa explícita: 401/400 do `cara-cracha`) e quais mantêm os tokens: falha de rede, tempo limite e 5xx devolvem `ApiError` para a tela, com [ Tentar de novo ]. Acrescentar essa transição ao diagrama, ao arranque (passo 4) e aos testes da seção 14. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/functional-design/functional-spec.md > seção 4 e R7 (fluxo pendente) | A regra R7 exige um fluxo pendente do Google, mas a spec não diz onde ele vive nem o que acontece se o processo do app for encerrado enquanto o navegador está aberto, algo comum no Android. Também não define o retorno `runmind://` que chega no arranque a frio ou com a L1 fora da tela. Sem fluxo em memória o retorno é descartado e o corredor fica sem entrar. Este é o risco que o corredor apontou como maior preocupação (retornos de login, Q2). | Especificar o ciclo de vida do `PendingProviderFlow`: em memória ou persistido (com `startedAt`), como o retorno é entregue ao `ProviderReturns` no arranque a frio e com o app em segundo plano, e a decisão sobre processo morto (recusar e voltar à L1 com erro, ou aceitar com o fluxo persistido). Cobrir os casos nos testes de casamento do retorno. | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/functional-design/functional-spec.md > R9 e seção 4 (estados do botão) | R9 promete que cancelamento devolve o botão a `pronto`, mas o navegador do sistema (custom tab no Android) não avisa o app quando o corredor o fecha. A spec não diz como o cancelamento é detectado. Pior, durante `abrindo` um segundo toque "não faz nada" e a L4 cobre a tela, então quem fecha o navegador fica até 5 minutos sem poder tentar de novo. | Definir como o cancelamento é percebido em cada plataforma (resultado do `ASWebAuthenticationSession` no iOS; no Android, retorno do app ao primeiro plano sem callback) e dar à L4 uma saída explícita, por exemplo [ Cancelar ] ou a volta ao primeiro plano encerrando o `abrindo`, sem esperar os 5 minutos. | Resolved (reviewer) |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/functional-design/functional-spec.md > seção 6 (linha 401 comum) e R12 | A repetição acontece uma vez depois do refresh. Se a chamada repetida volta 401 de novo, a tabela não diz o resultado (`unauthorized`? encerrar a sessão?). A tabela só prevê `unauthorized` quando a renovação falha. | Dizer o que acontece no segundo 401 (por exemplo `unauthorized` sem novo refresh, e se encerra a sessão) e cobrir no teste de renovação única. | Resolved (reviewer) |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/functional-design/functional-spec.md > R7, R10 e R11 | O contrato 5 traz `userId` e `username` obrigatórios no retorno, e R10 grava `runmind_username`. A spec não diz se esses parâmetros são validados nem de onde sai o `username` guardado (do retorno ou do JWT). R11 diz que o perfil vem só do JWT. | Declarar a fonte de `runmind_username` e se um retorno sem `userId` ou `username` é recusado. | Resolved (reviewer) |
| R-06 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/functional-design/functional-spec.md > R9 | O contrato 5 diz que, quando o fluxo pendente expira, o Login mostra L6. A U1 mostra um `StatusBanner` de erro na L1 e adia a L6 para a U2. O desvio é razoável, mas não está registrado como desvio. | Registrar o desvio em R9 (comportamento provisório até a U2) para a U2 saber que deve substituí-lo pela L6. | Resolved (reviewer) |
| R-07 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/functional-design/functional-spec.md > seção 8 itens 2 e 5 | O "Tentar de novo" depois de 120 s reenvia sem identificador de conversa. Se o servidor já criou a conversa e processou a mensagem, o reenvio gera uma segunda conversa e uma mensagem duplicada. A suposição sobre `POST /api/v1/chat/message` adia a conferência do formato para a geração de código. | Registrar o risco de duplicidade como aceito, ou fixar na especificação como o reenvio se comporta. A conferência do contrato do `chat-agent` pode ficar para a geração de código. | Resolved (reviewer) |
| R-08 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u1-esqueleto/functional-design/functional-spec.md > R9 (cancelamento no Android) e R7a | A regra dos 3 s no Android pode apagar o fluxo pendente se o corredor sair do navegador e voltar ao app sem concluir, e um retorno que chegue depois será descartado. Isso é seguro (nenhum token é gravado), mas o corredor precisa tocar de novo no botão. | Opcional: registrar o comportamento como aceito na implementação ou na geração de código. | New |

> R-01 Reviewer note: R13 limita o encerramento à recusa explícita (401/400) e R13a mantém os tokens em falha transitória. O passo 4 do arranque, o diagrama da seção 5 e os testes da seção 14 refletem a separação.

> R-02 Reviewer note: R7a define onde o fluxo pendente vive (armazenamento seguro, sem tokens), seu ciclo de vida, a entrega ao ProviderReturns antes da guarda no arranque a frio e em segundo plano, e o caso de processo encerrado. O passo 4a e a seção 14 cobrem.

> R-03 Reviewer note: R9 define a detecção por plataforma (fim da sessão no iOS, retorno ao primeiro plano em até 3 s no Android) e [ Cancelar ] na L4 como saída explícita.

> R-04 Reviewer note: R12a e a tabela da seção 6 definem o segundo 401 depois da repetição (`unauthorized`, sessão encerrada). A seção 14 inclui o teste.

> R-05 Reviewer note: R10 declara que `runmind_username` sai do JWT. R7 recusa retorno sem os quatro campos ou com `username` diferente do JWT.

> R-06 Reviewer note: R9 registra o desvio provisório da L6 pela faixa de erro, com troca na U2.

> R-07 Reviewer note: O item 7 da seção 8 registra o risco aceito do reenvio e o encaminhamento para a U8.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| (none declared) | n/a | O estágio não declara ferramentas de validação. Conferi à mão as referências R1 a R15 e os critérios AC1.1.x, AC1.2.x, AC2.1.x, AC4.1.x e AC10.1.x citados na spec. |

### Summary

Os sete achados abertos foram corrigidos no texto da spec: separação entre recusa e falha transitória na renovação, ciclo de vida do fluxo pendente, cancelamento por plataforma, segundo 401, fonte do username, desvio da L6 e risco do reenvio. Resta apenas uma observação Minor sobre o cancelamento no Android, que não bloqueia.
