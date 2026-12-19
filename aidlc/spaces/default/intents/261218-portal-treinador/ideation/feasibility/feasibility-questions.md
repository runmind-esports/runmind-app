# Feasibility & Constraints — Questions

## Q1. O que já está respondido pelo technical-environment.md e pelo intent-statement.md

- Sistemas existentes a integrar: runmid-app (Next.js 14/React 18) + runmid-api (Go/Gin) em produção; banco Neon Postgres; deploy manual via `gcloud run deploy` em Cloud Run (`runmind-483617`, us-central1). (Product-Definition/technical-environment.md — Project Technical Summary / Cloud Services)
- Stack e perfil do time: Douglas (CTO) sozinho no desenvolvimento, forte em TypeScript/Next.js e Go; Marcos (CEO/CPO) não escreve código. (Product-Definition/technical-environment.md — Team Size and Experience)
- Restrições organizacionais/orçamentárias: remuneração do Joelson (R$1,50/assinatura + 5% equity aos 20k pagantes); Joelson com ~8h/semana só na Fase 1, período que cai sobre Natal/Ano Novo. (intent-statement.md — via vision-document.md Business Constraints)
- Prazo: go/no-go 02/01/2027, code freeze 31/12/2026, lançamento 04/01/2027. (intent-statement.md — Initiative Trigger)
- Compliance: LGPD (dados de saúde são dado sensível); sem SOC2/ISO 27001/HIPAA/PCI-DSS adotado. (Product-Definition/technical-environment.md — Security / Compliance)
- Serviços de nuvem (GCP, não AWS): Cloud Run, Artifact Registry, Neon Postgres (externo); Cloud Build com gatilhos automáticos está na disallow list. (Product-Definition/technical-environment.md — Cloud Services)

- A. All correct
- B. Some need changing (say which and how)
- X. Other (please specify)

[Answer]: A. All correct

## Q2. [Arquitetura] A classificação automática (anamnese + teste de 3km → 1 de 12 grupos) ainda não foi construída e depende de decisões do Joelson ainda pendentes (cortes de tempo, fórmula de zonas). Isso é tecnicamente viável a tempo do lançamento de 04/01/2027?

A. Sim — viável se as decisões do Joelson chegarem a tempo (ex.: até 30/12); sem plano de contingência
B. Viável com contingência: lançar com atribuição manual de grupo (já construída) enquanto a automação é finalizada em paralelo/pós-lançamento
C. Não viável a tempo — recomendar adiar a automação para uma fase própria pós-lançamento desde já
D. Not yet defined
X. Other (please specify)

[Answer]: A. Sim — viável se as decisões do Joelson chegarem a tempo (ex.: até 30/12); sem plano de contingência

## Q3. [Segurança] Migrar secrets (connection string do banco, secret de assinatura JWT) do env var atual para o Secret Manager do GCP antes do lançamento — dado que dados de saúde (LGPD) estão chegando — é constraint obrigatória deste MVP ou risco aceito para depois?

A. Obrigatória antes do lançamento de 04/01 (ou do code freeze de 31/12)
B. Risco aceito — registrar no RAID log e migrar depois do lançamento
C. Not yet defined
X. Other (please specify)

[Answer]: A. Obrigatória antes do lançamento de 04/01 (ou do code freeze de 31/12)

## Q4. [Qualidade] Introduzir um gate mínimo de CI (os testes do `ci.yml` do runmid-api bloqueando merge) antes do code freeze de 31/12 — obrigatório para este MVP ou fora de escopo?

A. Obrigatório — wire o job existente como required check antes de 31/12
B. Fora de escopo deste MVP — manter como está (CI roda mas não bloqueia nada)
C. Not yet defined
X. Other (please specify)

[Answer]: A. Obrigatório — wire o job existente como required check antes de 31/12

## Q5. [Arquitetura] A extração do portal (admin/treinador) para seu próprio app/serviço (monorepo split, já recomendada e viável segundo o technical-environment.md) — deve ficar fora de escopo deste MVP, só documentada como débito técnico, ou há um motivo técnico que force fazer isso antes do lançamento?

A. Fora de escopo — documentar como débito técnico (ADR) e decidir quando fazer depois do lançamento
B. Deve ser feita antes do lançamento — há um motivo técnico que obriga (especifique)
C. Not yet defined
X. Other (please specify)

[Answer]: A. Fora de escopo — documentar como débito técnico (ADR) e decidir quando fazer depois do lançamento

## Q6. [Organizacional] A disponibilidade limitada do Joelson (~8h/semana na Fase 1, sobre o período de Natal/Ano Novo) para revisar os 12 planos-base é um risco aceito a registrar no RAID log, ou precisa mudar o plano de entrega (ex.: liberar beta em ondas, reduzir o número de grupos no lançamento)?

A. Risco aceito — registrar no RAID log; manter o plano de 12 grupos completos até 30/12
B. Precisa mudar o plano de entrega (especifique como)
C. Not yet defined
X. Other (please specify)

[Answer]: A. Risco aceito — registrar no RAID log; manter o plano de 12 grupos completos até 30/12

## Consolidated Summary Confirmation

- Looks correct
- Request changes

[Answer]: Looks correct
