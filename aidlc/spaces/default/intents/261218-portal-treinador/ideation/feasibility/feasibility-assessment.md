# Feasibility Assessment — Portal do Treinador (RunMind)

## Technical Viability

Esta avaliação parte do problema, cliente, métricas e fronteira de escopo já confirmados em
`intent-statement.md` (Intent Capture & Framing). O Portal do Treinador é uma feature brownfield sobre o runmid-app (Next.js 14/React 18) e o
runmid-api (Go/Gin) existentes, com Neon Postgres e deploy manual em Cloud Run
(`runmind-483617`, us-central1). Grande parte do mecanismo (CRUD de usuários do portal, editor
de perfis/regras, atribuição manual de grupo) já está construída e em produção, o que reduz
risco técnico para o core do MVP. [Q1]

O item de maior risco técnico é a **classificação automática** (anamnese + teste de 3km →
1 de 12 grupos de largada), que ainda não foi construída e depende de decisões de método do
Joelson que seguem em aberto (cortes de tempo por nível/distância — OQ-B-9; fórmula de
conversão de pace em zonas — OQ-B-3). A decisão registrada é tratar isso como **tecnicamente
viável a tempo do lançamento de 04/01/2027, sem plano de contingência formal** — ou seja, o
cronograma assume que o Joelson entrega essas decisões a tempo (ex.: até 30/12/2026). [Q2]

## Risk Analysis

| Risco | Probabilidade | Impacto | Nota |
|-------|----------------|---------|------|
| Decisões pendentes do Joelson (cortes de 3km, fórmula de zonas) não chegarem a tempo de 30/12 | Média-Alta | Alto — bloqueia a classificação automática e pode atrasar o G2 do go/no-go | Sem contingência decidida (Q2); ver RAID log |
| Dados de saúde (LGPD) trafegando com secrets ainda em env var, não em Secret Manager | Média | Alto — risco de exposição de dados sensíveis | Migração para Secret Manager decidida como obrigatória antes do lançamento [Q3] |
| Ausência de gate de CI permite merge/deploy sem testes passando, às vésperas do code freeze | Média | Médio — maior chance de regressão não detectada | Gate de CI decidido como obrigatório antes de 31/12 [Q4] |
| Disponibilidade limitada do Joelson (~8h/semana) coincide com o período de festas | Alta | Médio — pode atrasar a revisão dos 12 planos-base | Risco aceito; mantido o plano de 12 grupos completos até 30/12 [Q6] |

## Recommendation

Prosseguir com o escopo do MVP como está, com três ações decididas como obrigatórias antes do
lançamento (migração de secrets, gate de CI) ou do code freeze, e dois riscos aceitos
explicitamente registrados no RAID log (ausência de contingência para a classificação
automática; disponibilidade do Joelson). A extração do portal para um app/serviço próprio
(monorepo split) fica fora de escopo deste MVP, documentada como débito técnico. [Q2], [Q3],
[Q4], [Q5], [Q6]

## Assumptions & Open Questions

None.
