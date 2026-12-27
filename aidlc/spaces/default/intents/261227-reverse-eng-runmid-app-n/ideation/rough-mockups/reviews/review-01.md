## Review

**Verdict:** READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-12-27T17:13:34Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/ideation/rough-mockups/wireframes.md > Assumptions & Open Questions (lista de espera) e Cobertura do backlog, item 12 | O item 12 do backlog e o escopo (Q2) colocam a lista de espera dentro do escopo, e a pergunta Q1 prometia um wireframe para ela. O artefato não entrega tela e deixa a decisão em aberto. O item 12 fica sem cobertura de UI definida. | Decidir antes de aprovar: lista de espera sai do escopo do app Flutter (e o backlog e o escopo são corrigidos), ou ganha tela. Registrar a decisão. | New |
| R-02 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/ideation/rough-mockups/wireframes.md > W14 e user-flow.md > Fluxo principal (nó B) | O aviso "foi reescrito" aparece para quem veio do app antigo "sem sessão salva". O app não diz como distinguir quem atualizou de quem instalou agora. Sem esse critério, um corredor novo pode ver o aviso por engano. | Dizer como o app reconhece a atualização (por exemplo, dado local do app antigo) ou aceitar que o aviso apareça a todo corredor sem sessão na primeira abertura. | New |
| R-03 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/ideation/rough-mockups/wireframes.md > W3 Planos | Os textos dos botões são inconsistentes: "Assinar Pro" no cartão Premium e "Assinar" no Semestral. Os planos Premium e Semestral também não vêm de nenhum artefato upstream. | Padronizar o nome do plano e dos botões, e confirmar na fonte (app atual ou plano GSD) quais planos existem. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/ideation/rough-mockups/user-flow.md > Vincular o WhatsApp | O fluxo diz que o cartão passa a "Vinculado" depois que o WhatsApp abre, mas não diz como o app descobre que a vinculação terminou (atualização ao voltar ao app, ou consulta periódica). Também não há estado de espera. | Acrescentar o gatilho da atualização do cartão e o estado "aguardando vínculo" na W8. | New |
| R-05 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/ideation/rough-mockups/user-flow.md > Fluxo principal (L1 a L4) | O diagrama manda o login Apple nativo pelo L4 "Retorno", como Google, Strava e Garmin. O login Apple nativo não volta de um navegador, e a nota sobre o link de retorno só vale para Strava e Garmin. | Separar o caminho do Apple (sem retorno por link) dos provedores por navegador, ou dizer que o L4 só mostra o processamento. | New |
| R-06 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/ideation/rough-mockups/wireframes.md > W1 a W14, linhas de acessibilidade | A etapa pede título, regiões e ponto de entrada de foco por tela. W3, W5, W9, W10, W11 e W12 trazem o título e o primeiro foco, mas não as regiões (cabeçalho, conteúdo, navegação). W1 e W6 nomeiam as regiões. | Padronizar a linha de acessibilidade de todas as telas W com as regiões. | New |
| R-07 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/ideation/rough-mockups/user-flow.md > Navegar pelo app | A regra "de qualquer área, voltar leva ao chat" conflita com as telas W, que têm seta "<" para a tela anterior (W10 para Treino, W12 para a Semana, W11 detalhe para o Histórico). O destino do voltar dentro das áreas com subtelas não está definido. | Dizer que o voltar sobe um nível dentro da área e só do nível raiz leva ao chat (ou o oposto), e ajustar o diagrama. | New |
| R-08 | Minor | aidlc/spaces/default/intents/261227-reverse-eng-runmid-app-n/ideation/rough-mockups/wireframes.md > W13 e Decisões de UI (Q4 e Assumptions) | O texto da W13 cita "Kili" sem que nenhum artefato upstream explique quem é. O lugar da troca de tema ficou como suposição em Configurações > Conta, enquanto a Q4 respondeu "igual ao atual" (o app atual tem um botão de tema, não um item de configuração). | Confirmar se "Kili" é o nome do coach no app atual. Decidir se o botão de tema fica onde o app atual o põe ou na W6, e dizer qual. | New |

### Summary

Os wireframes e o fluxo seguem as respostas Q1 a Q8, cobrem o backlog e os estados de erro e vazio das telas novas, e registram com honestidade as divergências com o plano GSD (FOUND-08 e FOUND-11). Falta decidir a lista de espera do item 12, que ficou sem tela, e há alguns detalhes menores de fluxo e acessibilidade. Nada disso impede o time de engenharia de começar.
