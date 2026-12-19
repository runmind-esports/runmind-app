# Intent Capture & Framing — Questions

## Sources

- [desc] Initial description: "Using AI-DLC, start Requirements Analysis for this product. Before anything else, load these inputs from Product-Definition/:\n\n- vision-document.md — business vision: problem, target users, success metrics, MVP scope (IN/OUT), risks.\n- technical-environment.md — technical constraints: languages, frameworks, cloud, architecture, security, testing.\n- open-questions.md — 15 pre-declared ambiguities (11 business, 4 technical; 1 resolved); resolve them before User Stories or Application Design.\n\nTreat the MVP \"Features IN\" list as the scope boundary. Honour the allow/deny lists in technical-environment.md as constraints, not suggestions."
- [scope] Workflow-selected scope: `mvp`.

## Q1. [Produto] O que seus documentos já respondem

- Problema de negócio: sem o Responsável Técnico (Joelson, CREF) registrando o método de forma estruturada, a Runmind não cumpre a exigência legal do CREF nem consegue prescrever treino em escala — risco direto ao lançamento de 04/01/2027. (Product-Definition/vision-document.md — Problem Statement)
- Cliente-alvo: Joelson (RT) precisa de um canal pra registrar/revisar o método sem montar planilha manual; o corredor é o beneficiário indireto, sem perceber que existe um portal por trás. (Product-Definition/vision-document.md — Target Users and Stakeholders)
- Métricas de sucesso: 12/12 planos-base aprovados; ~5min/corredor de revisão na Fase 2; ≥90% das planilhas aprovadas sem ajuste na Fase 2; ≤6h/mês de esforço de revisão na Fase 3. (Product-Definition/vision-document.md — Success Metrics)
- Gatilho da iniciativa: exigência regulatória do CREF combinada com o prazo duro do lançamento (go/no-go em 02/01/2027, lançamento em 04/01/2027, congelamento de código em 31/12). (Product-Definition/vision-document.md — Business Drivers / Business Constraints)
- Mapa de stakeholders: Joelson (RT, dono do método), Marcos (CEO/CPO, conduz entrevistas e converte em fichas), Douglas (CTO, constrói o portal e a integração técnica), Corredor (usuário final indireto). (Product-Definition/vision-document.md — Target Users and Stakeholders)

- A. All correct
- B. Some need changing (say which and how)
- X. Other (please specify)

[Answer]: A. All correct

## Q2. [Produto] Quem decide escopo/prioridade do Portal do Treinador, e quem influencia essa decisão?

A. Marcos (CEO/CPO) decide sozinho; Douglas e Joelson influenciam
B. Decisão compartilhada entre Marcos e Douglas; Joelson influencia via requisitos de método
C. Joelson tem veto em decisões que afetam segurança/metodologia clínica; Marcos decide o restante do escopo
D. Not yet defined
X. Other (please specify)

[Answer]: B. Decisão compartilhada entre Marcos e Douglas; Joelson influencia via requisitos de método

## Q3. [Produto] Há requisitos de comunicação ou cadência de reporte entre as partes até o lançamento?

A. Não há cadência formal — comunicação ad hoc (WhatsApp/reunião) quando necessário
B. Cadência semanal de status até 04/01/2027
C. Apenas nos marcos críticos (go/no-go em 02/01, code freeze em 31/12, lançamento em 04/01)
D. Not applicable
X. Other (please specify)

[Answer]: D. Not applicable

## Q4. [Produto] Além da lista "Features OUT" já documentada (biblioteca de treinos completa, voz do Joelson na Kili, rastreamento de conformidade regra×treino, subgrupos dentro dos 12 grupos, planos de montanha/ultra), há algo mais que esta primeira versão do Portal do Treinador deve deixar explicitamente de fora?

A. Não, a lista de Features OUT já documentada é completa
B. Sim, há mais itens a excluir (especifique quais e por quê)
C. Not yet defined
X. Other (please specify)

[Answer]: A. Não, a lista de Features OUT já documentada é completa

## Q5. [Produto] As perguntas em aberto do Joelson que bloqueiam partes do MVP (ex.: OQ-B-9 — cortes de tempo do teste de 3km por nível/distância; OQ-B-3 — fórmula de conversão de pace em zonas; OQ-B-7 — dono técnico da classificação automática) devem ser tratadas, neste momento do intake, como:

A. Riscos conhecidos deste intake, a resolver nas próximas etapas (ex.: Requirements Analysis) antes da implementação
B. Bloqueadores que precisam de resposta do Joelson antes mesmo de prosseguir com as próximas etapas do AI-DLC
C. Not yet defined
X. Other (please specify)

[Answer]: A. Riscos conhecidos deste intake, a resolver nas próximas etapas (ex.: Requirements Analysis) antes da implementação

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
