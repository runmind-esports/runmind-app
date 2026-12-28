## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-12-27T22:25:23Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Critical | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/construction/u7-onboarding/functional-design/functional-spec.md > "Endpoints usados" (campos de SaveProfileRequest) e Fluxo 2 passo 2 | A lista de perguntas e de campos não bate com `src/features/onboarding/hooks/useOnboarding.ts`. O spec cita pergunta de "pace de 5 km", "maior corrida" e "dia do longão". A web envia `pace5kSeconds: 0` fixo e não envia `longestRunKm` nem `longRunDay`. As perguntas reais são goal, fitness, running (com weeklyKm), raced, days, otherActivities, injury (com detalhes), strength, integrations e teste3km, além do passo de nome. O spec omite `otherActivities`, `trainingPreference` (fixo 'any') e `includeStrengthTraining`, que são campos obrigatórios em `SaveProfileRequest`. O spec promete mapeamento "campo a campo" com teste golden, mas o desenvolvedor não consegue montar o pedido a partir dele. As tabelas de conversão (weeklyKm, days, fitness 1-5 para nível, GOAL_TO_DISTANCIA) também não estão registradas. | Reescrever a lista de perguntas e o mapeamento de resposta para campo conforme `useOnboarding`: valores fixos, tabelas de conversão e o formato de `injuriesHistory` e `otherActivities`. Remover as perguntas e campos que a web não usa. | New |
| R-02 | Critical | functional-spec.md > Fluxo 4 passo 2 e Fluxo 5 passo 2 | O spec diz que, se o corredor pular o teste de 3 km, o plano é criado e a Semana 1 (O12) é mostrada. Na web, pular (teste3km = 0) faz o app ir direto ao `/chat`, sem tela de plano, e o fluxo "complete seu teste" no Meu grupo retoma depois. O spec também afirma que a resposta do POST traz "o plano", mas `RunnerProfileResponse` (`onboarding.types`) não tem plano nenhum. Falta definir de onde vem a Semana 1 do O12 e como ela "aparece no chat (C2)". Não há contrato nem endpoint citado para isso. | Definir o comportamento de "pular" conforme a web (ou registrar o desvio como decisão com dono). Dizer qual endpoint ou contrato fornece a Semana 1 e como o chat a recebe. Alinhar com a U9, que tem a semana do plano. | New |
| R-03 | Major | functional-spec.md > Fluxo 3 e Fluxo 5 | Na web, "integrations" só registra a intenção. A conexão por OAuth (redirecionamento de página inteira, uma por vez) acontece depois que o perfil é salvo. O spec põe os cartões da U6 como passo ativo antes do teste de 3 km. Isso implica um desvio de redirecionamento no meio do rascunho. Não está dito como o app retoma após o retorno do OAuth, nem se `stravaConnected` é lido antes do envio. | Especificar a ordem real: conectar durante o passo ou depois do envio. Dizer como o rascunho e a posição são retomados no retorno do OAuth. | New |
| R-04 | Major | functional-spec.md > Fluxo 1 e frontend-components.md > `TrainingProfileGate` | O spec diz que o resultado do `hasTrainingProfile` vale até o fim da sessão, mas não diz como a guarda da U1 observa a mudança para `true` depois do envio (a guarda está em outra unidade). O cache por sessão também não cobre logout seguido de login com outra conta. O contrato 10 não fixa quem invalida o cache. | Definir o ponto de invalidação (logout, troca de `sub`) e como `TrainingProfileGate` notifica a guarda da U1 após o envio, conforme o contrato 10. | New |
| R-05 | Minor | functional-spec.md > Fluxo 2 passo 2 e mockups | "Passo n de 13" não é fechado com a lista de passos. O spec conta 10 perguntas, mais O0, conectar, 3 km, criar plano e Semana 1, o que passa de 13. O fluxo real tem 10 chaves mais o nome. | Numerar os passos O0 a O12 uma vez, dizendo quais contam na barra. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Comparação com `src/features/onboarding` (useOnboarding.ts, onboardingApi.ts, onboarding.types) | Divergências nos campos, no fluxo de pular o 3 km e na resposta do POST | Confirma os dois achados Critical |

### Summary

O spec da U7 descreve um onboarding que a web atual não implementa: perguntas e campos errados, plano e Semana 1 sem fonte de dados, e a regra de pular o teste de 3 km invertida em relação à web. Um desenvolvedor não consegue montar o payload golden nem o fluxo final a partir dele.
