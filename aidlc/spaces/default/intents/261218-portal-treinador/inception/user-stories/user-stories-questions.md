# User Stories — Plano e Perguntas

## Abordagem de Personas

- **Joelson** (Responsável Técnico / RT) — persona primário, único usuário direto das 4
  capacidades novas. Goals: revisar/aprovar o método em escala por grupo, sem montar planilha
  manual. Pain points: pouco tempo (~8h/semana na Fase 1), período de festas.
- **Corredor** — persona secundário/indireto: não interage com o portal, mas é afetado por
  toda decisão do Joelson (classificação, plano, triagem). Gera histórias do tipo "para que o
  corredor receba X", mesmo sem interface própria nesta intent.

## Formato de História

Padrão INVEST: "Como [persona], eu quero [ação], para que [benefício]". Critérios de aceitação
em Given/When/Then, cobrindo pelo menos o caminho feliz e um caso de erro/borda por história.
IDs: `US{grupo}.{seq}` por história, `AC{grupo}.{seq}.{criterio}` por critério.

## Abordagem de Priorização

MoSCoW por história, informado pelos 5 grupos de FRs (todos Must Have no requirements.md) —
a fronteira final do MVP é decidida na Delivery Planning; aqui a prioridade por história ajuda
essa decisão futura, sem fechá-la agora.

## Abordagem de Quebra (Breakdown)

Por área de domínio, espelhando os 5 grupos de FR do requirements.md (navegação, classificação
automática, prescrição por grupo, triagem clínica, fila de exceções), com histórias
individuais quebradas por padrão de workflow/variação de regra de negócio dentro de cada
grupo (ex.: FR3 vira uma história de "ver plano" + uma de "editar e publicar" + uma de
"propagação retroativa").

## Q1. [Produto] A abordagem acima (personas, formato, priorização, quebra por domínio) está correta?

A. All correct
B. Some need changing (say which and how)
X. Other (please specify)

[Answer]: A. All correct

## Q2. [Produto] Dentro de cada grupo de FR, o nível de granularidade de história deve ser:

A. Uma história por FR{n} (ex.: uma única história cobre toda a classificação automática)
B. Uma história por FR{n}.{m} (sub-requisito) — mais granular, mais histórias, mais fácil de estimar/testar individualmente
C. Not yet defined
X. Other (please specify)

[Answer]: A. Uma história por FR{n} (ex.: uma única história cobre toda a classificação automática)

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
