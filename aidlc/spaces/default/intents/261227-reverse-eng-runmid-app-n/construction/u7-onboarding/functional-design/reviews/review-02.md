## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:27:09Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u7-onboarding/functional-design/functional-spec.md > "Endpoints usados" (campos de SaveProfileRequest) e Fluxo 2 passo 2 | A lista de perguntas e de campos não bate com `src/features/onboarding/hooks/useOnboarding.ts`. O spec cita pergunta de "pace de 5 km", "maior corrida" e "dia do longão". A web envia `pace5kSeconds: 0` fixo e não envia `longestRunKm` nem `longRunDay`. As perguntas reais são goal, fitness, running (com weeklyKm), raced, days, otherActivities, injury (com detalhes), strength, integrations e teste3km, além do passo de nome. O spec omite `otherActivities`, `trainingPreference` (fixo 'any') e `includeStrengthTraining`, que são campos obrigatórios em `SaveProfileRequest`. O spec promete mapeamento "campo a campo" com teste golden, mas o desenvolvedor não consegue montar o pedido a partir dele. As tabelas de conversão (weeklyKm, days, fitness 1-5 para nível, GOAL_TO_DISTANCIA) também não estão registradas. | Reescrever a lista de perguntas e o mapeamento de resposta para campo conforme `useOnboarding`: valores fixos, tabelas de conversão e o formato de `injuriesHistory` e `otherActivities`. Remover as perguntas e campos que a web não usa. | Unresolved |
| R-02 | Critical | functional-spec.md > Fluxo 4 passo 2 e Fluxo 5 passo 2 | O spec diz que, se o corredor pular o teste de 3 km, o plano é criado e a Semana 1 (O12) é mostrada. Na web, pular (teste3km = 0) faz o app ir direto ao `/chat`, sem tela de plano, e o fluxo "complete seu teste" no Meu grupo retoma depois. O spec também afirma que a resposta do POST traz "o plano", mas `RunnerProfileResponse` (`onboarding.types`) não tem plano nenhum. Falta definir de onde vem a Semana 1 do O12 e como ela "aparece no chat (C2)". Não há contrato nem endpoint citado para isso. | Definir o comportamento de "pular" conforme a web (ou registrar o desvio como decisão com dono). Dizer qual endpoint ou contrato fornece a Semana 1 e como o chat a recebe. Alinhar com a U9, que tem a semana do plano. | Resolved (reviewer) |
| R-03 | Major | functional-spec.md > Fluxo 3 e Fluxo 5 | Na web, "integrations" só registra a intenção. A conexão por OAuth (redirecionamento de página inteira, uma por vez) acontece depois que o perfil é salvo. O spec põe os cartões da U6 como passo ativo antes do teste de 3 km. Isso implica um desvio de redirecionamento no meio do rascunho. Não está dito como o app retoma após o retorno do OAuth, nem se `stravaConnected` é lido antes do envio. | Especificar a ordem real: conectar durante o passo ou depois do envio. Dizer como o rascunho e a posição são retomados no retorno do OAuth. | Resolved (reviewer) |
| R-04 | Major | functional-spec.md > Fluxo 1 e frontend-components.md > `TrainingProfileGate` | O spec diz que o resultado do `hasTrainingProfile` vale até o fim da sessão, mas não diz como a guarda da U1 observa a mudança para `true` depois do envio (a guarda está em outra unidade). O cache por sessão também não cobre logout seguido de login com outra conta. O contrato 10 não fixa quem invalida o cache. | Definir o ponto de invalidação (logout, troca de `sub`) e como `TrainingProfileGate` notifica a guarda da U1 após o envio, conforme o contrato 10. | Resolved (reviewer) |
| R-05 | Minor | functional-spec.md > Fluxo 2 passo 2 e mockups | "Passo n de 13" não é fechado com a lista de passos. O spec conta 10 perguntas, mais O0, conectar, 3 km, criar plano e Semana 1, o que passa de 13. O fluxo real tem 10 chaves mais o nome. | Numerar os passos O0 a O12 uma vez, dizendo quais contam na barra. | Unresolved |
| R-06 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u7-onboarding/functional-design/functional-spec.md > Perguntas e conversão, linha 7 (`injury`) | O spec define `injuriesHistory` como `{has: ..., details?: ...}`, mas a web envia `{hasInjury: boolean, details?: string}` (`mapAnswersToRequest`). O teste golden da AC3.1.2 falharia e o backend receberia uma chave que não conhece. | Trocar `has` por `hasInjury` e dizer que `details` só entra quando a resposta é sim e o texto aparado não é vazio. | New |
| R-07 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u7-onboarding/functional-design/functional-spec.md > Perguntas e conversão, linha 1 (`goal`) | `GOAL_TO_DISTANCIA` é citada como "mesma tabela da web" sem listar os valores. O app Flutter não pode importar a tabela. Os valores são run5k/improve5k = 5km, run10k/improve10k = 10km, run21k/improve21k = 21km, run42k/improve42k = 42km, e qualquer outra chave = vazio. | Copiar a tabela para o spec. | New |
| R-08 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u7-onboarding/functional-design/functional-spec.md > Fluxo 3, passo 3 | O spec diz "para cada provedor... um de cada vez". A web dispara no máximo um (Strava, senão Garmin), porque a conexão é um redirecionamento de página inteira, e o resto fica para Integrações. O Fluxo 3 e o texto "os demais ficam" ficam ambíguos. | Dizer qual é a ordem (Strava primeiro) e que só um provedor é conectado no onboarding. | New |

> R-01 Reviewer note: A lista de perguntas, as tabelas de conversão, os campos fixos (`pace5kSeconds: 0`, `trainingPreference: "any"`) e `otherActivities`/`includeStrengthTraining` agora batem com `useOnboarding.ts`. Resta um desvio no pedido: `injuriesHistory` (ver novo achado). Rebaixado de Critical para Major.

> R-02 Reviewer note: Fluxo 4, passo 3 agora vai direto ao chat sem o tempo do teste, como `goNext` da web.

> R-03 Reviewer note: A conexão acontece depois do envio, com retomada definida (caso de borda "app fechado durante a conexão").

> R-04 Reviewer note: Fluxo 1, passo 2 define a invalidação do cache e o aviso à guarda da U1.

> R-05 Reviewer note: `frontend-components.md` ainda diz "Passo n de 13", enquanto o spec fixa 10 perguntas.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Comparação manual com `useOnboarding.ts`, `goalToDistancia.ts`, `onboardingApi.ts` | 1 divergência no corpo do pedido (`hasInjury`) | Corrigir antes do golden. |

### Summary

O spec agora segue a web em quase tudo (fluxo, conversões, pular o teste, conexão depois do envio, `ProfileGate`). Resta a chave errada `injuriesHistory.has` (deve ser `hasInjury`), que quebraria o golden. É um Major e há 1 só, então o verdict é READY. Corrija também o "Passo n de 13".
