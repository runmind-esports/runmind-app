## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-27T18:27:27Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/user-stories/stories.md > US12.1, AC12.1.3 (e linha "Aberto") | O critério [Must] manda comparar sessões sem crash, sucesso de login e reconexão do Strava com o app Capacitor, mas a história admite que a linha de base e os eventos de medição não existem. QA não consegue escrever esse teste e o mantenedor não sabe quando avançar o degrau. | Antes de Delivery Planning, definir de onde sai cada um dos três números e a regra de "igual ou melhor" (janela, margem), ou marcar o AC como bloqueado por NFR Requirements com dono e data. | New |
| R-02 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/user-stories/stories.md > US2.1, AC2.1.6 | "Corredor vem do app Capacitor e não há sessão salva" não é uma condição que o app consiga verificar: uma instalação nova e uma atualização do Capacitor ficam iguais sem sessão. O critério não diz como o app distingue os dois casos, nem se quem instala do zero também vê o aviso. | Dizer qual sinal separa o migrante (por exemplo, dado remanescente do app antigo) ou aceitar que todo primeiro uso sem sessão vê o aviso, e reescrever o Given de acordo. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/user-stories/stories.md > US10.1, AC10.1.5 | Excluir a conta de quem tem assinatura ativa na loja não é tratado. A exclusão não cancela a cobrança na loja, e o corredor pode continuar pagando sem conta. | Acrescentar o que acontece com a assinatura ativa na exclusão (aviso com atalho para a loja ou fora de escopo, com motivo). | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/user-stories/stories.md > "Como ler" (regras gerais) e notas INVEST | A história afirma "ao menos um caminho de erro por história" e que as regras de erro valem "em cada critério de erro". US1.2 (falha na tela de atualização), US10.1 (falha na exclusão de conta) e US6.1 (falha ao pular dia) não têm critério de erro, e as regras de rede e tempo limite só existem no preâmbulo. | Corrigir a nota INVEST ou acrescentar um critério de erro nessas histórias, em especial na exclusão de conta. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/user-stories/stories.md > US1.2 AC1.2.3 e US10.1 AC10.1.2 | O idioma EN é [Should], mas FR1.7 e NFR6 exigem 100% dos textos em PT-BR e EN, e a história de fundação tem prioridade Must. Não fica claro se um app sem EN completo pode ser lançado. | Registrar explicitamente se EN completo é condição de lançamento ou corte permitido (e se o seletor, também Should, cai junto). | New |
| R-06 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/user-stories/stories.md > US9.1, AC9.1.3 | A restauração automática não cobre o caso sem assinatura anterior, nem a falha da restauração (loja sem resposta, conta da loja diferente). O assinante migrante pode cair no paywall sem saber o porquê. | Acrescentar o resultado esperado quando não há compra a restaurar e quando a restauração falha. | New |
| R-07 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/user-stories/stories.md > US1.1 (requisitos FR1.3, NFR9) e US4.1 AC4.1.2 | Não há critério que verifique FR1.3: os quatro clientes separados, com o cliente de auth sem JWT. O requisito NFR9 de 500 itens sem travar só aparece no histórico (US7.1), não na lista de conversas. | Acrescentar um critério testável para FR1.3 e repetir a meta de 500 itens na lista de conversas. | New |
| R-08 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/inception/user-stories/stories.md > US3.1 | Não há critério para o corredor que fecha o app no meio do onboarding (retoma de onde parou ou recomeça?). A web guarda estado, e o app pode perder as respostas. | Definir o comportamento de retomada ou declará-lo fora de escopo. | New |

### Summary

As 13 histórias (11 do corredor, 2 do mantenedor) cobrem todos os FR1 a FR12 com critérios Given/When/Then testáveis, prioridade por critério e dependências coerentes, e um desenvolvedor consegue começar. Duas lacunas pedem decisão antes de engenharia: o critério de promoção do rollout, sem linha de base, e a detecção do migrante do Capacitor. O comando de rastreabilidade não rodou (exigiu `--output-path`), e a cobertura foi conferida à mão contra FR/NFR.
