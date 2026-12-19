# Scope Definition & Prioritization — Questions

## Q1. O que já está respondido pelo vision-document.md e pelos artefatos anteriores

- Escopo IN do MVP (6 capacidades): editor de perfis/regras (já construído), classificação automática em 1 de 12 grupos, prescrição padrão de 12 semanas por grupo com aceite do Joelson, atribuição manual de grupo (override, já construído), aba de alertas de triagem clínica, fila de exceções consolidada. (Product-Definition/vision-document.md — MVP Scope Features IN)
- Escopo OUT confirmado: biblioteca de treinos completa, voz do Joelson na Kili, rastreamento de conformidade, subgrupos de refinamento, planos de montanha/ultra. (intent-statement.md — Initial Scope Signal)
- Prioridades não funcionais do MVP: segurança/LGPD (dados de saúde), disponibilidade (lançamento ao vivo, sem downtime tolerável), latência (resposta da Kili no WhatsApp em tempo hábil). (Product-Definition/vision-document.md — MVP Scope: Non-Functional Priorities)
- Prazos: go/no-go 02/01/2027 (critérios G2 — classificação automática/prescrição por grupo — e G3 — triagem de segurança); code freeze 31/12/2026; lançamento 04/01/2027. (feasibility-assessment.md)

- A. All correct
- B. Some need changing (say which and how)
- X. Other (please specify)

[Answer]: A. All correct

## Q2. [Produto] Dentro das 6 capacidades do MVP IN, qual a priorização MoSCoW? Dado que o go/no-go (G2, G3) depende de várias delas, alguma é Should/Could em vez de Must Have?

A. Todas as 6 são Must Have — nenhuma pode faltar para o go/no-go de 02/01
B. A maioria é Must Have, exceto a fila de exceções consolidada, que é Should Have (hoje já existe status por regra, só falta consolidar)
C. Not yet defined
X. Other (please specify)

[Answer]: A. Todas as 6 são Must Have — nenhuma pode faltar para o go/no-go de 02/01

## Q3. [Entrega] Qual a ordem de sequenciamento preferida entre as capacidades ainda não construídas (classificação automática, prescrição por grupo, triagem de segurança, fila de exceções)?

A. Risco primeiro — começar pela classificação automática (maior incerteza, depende do Joelson) para folga de tempo
B. Valor primeiro — começar pela prescrição por grupo (o que o Joelson mais precisa revisar)
C. Dependência primeiro — seguir a cadeia: classificação automática → prescrição por grupo → triagem de segurança → fila de exceções
D. Not yet defined
X. Other (please specify)

[Answer]: A. Risco primeiro — começar pela classificação automática (maior incerteza, depende do Joelson) para folga de tempo

## Q4. [Entrega] Há prazos específicos amarrados a capacidades individuais, além dos marcos gerais (go/no-go 02/01, code freeze 31/12, lançamento 04/01)?

A. Sim — classificação automática e prescrição por grupo (12/12 planos-base) precisam estar prontas até 30/12 para o Joelson revisar antes do go/no-go
B. Não, só os marcos gerais já documentados se aplicam
C. Not yet defined
X. Other (please specify)

[Answer]: B. Não, só os marcos gerais já documentados se aplicam

## Q5. [Arquitetura] Confirma a cadeia de dependências entre as capacidades do MVP: atribuição manual de grupo (já existe) é o fallback enquanto a classificação automática não está pronta; a prescrição por grupo depende da classificação (automática ou manual) existir; a triagem de segurança e a fila de exceções podem ser construídas em paralelo, sem depender da classificação?

A. Confirmado — essa é a cadeia de dependências real
B. Parcialmente — há uma dependência adicional ou diferente (especifique)
C. Not yet defined
X. Other (please specify)

[Answer]: A. Confirmado — essa é a cadeia de dependências real

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
