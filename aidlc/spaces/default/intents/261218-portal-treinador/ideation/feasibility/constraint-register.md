# Constraint Register — Portal do Treinador (RunMind)

## Technical Constraints

| Constraint | Detail | Source |
|------------|--------|--------|
| Linguagens obrigatórias | TypeScript 5.x (frontend, Next.js 14) e Go 1.25 (backend, Gin) | [Q1] |
| Banco de dados | Postgres via Neon; sem NoSQL/cache/índice de busca no stack hoje | [Q1] |
| Nuvem | GCP apenas (Cloud Run us-central1, Artifact Registry); Cloud Build com gatilhos automáticos está na disallow list | [Q1] |
| Deploy | Manual (`docker build` local + `gcloud run deploy --image`); sem CI/CD automático hoje | [Q1] |
| Padrões de código proibidos | Sem ORM no backend Go (SQL cru via `database/sql`); sem outra lib de state management além de React Query + `useState` no frontend | [Q1] |
| Secrets | Migração para o Secret Manager do GCP é **obrigatória** antes do lançamento, dado o volume de dados de saúde (LGPD) chegando | [Q3] |
| CI | Gate mínimo de CI (testes do runmid-api bloqueando merge) é **obrigatório** antes do code freeze de 31/12/2026 | [Q4] |

## Organizational Constraints

| Constraint | Detail | Source |
|------------|--------|--------|
| Equipe | Douglas (CTO) é o único desenvolvedor; Marcos (CEO/CPO) não escreve código | [Q1] |
| Remuneração do Joelson | R$1,50/assinatura paga + 5% de equity aos 20k pagantes (termo ainda sem assinatura) | [Q1] |
| Disponibilidade do Joelson | ~8h/semana na Fase 1, período que cai sobre o Natal/Ano Novo — risco aceito, sem mudança no plano de entrega | [Q6] |
| Prazo | Go/no-go em 02/01/2027; code freeze em 31/12/2026; lançamento em 04/01/2027 | [Q1] |

## Regulatory / Compliance Constraints

| Constraint | Detail | Source |
|------------|--------|--------|
| Exigência CREF | O Responsável Técnico (Joelson) precisa estar formalmente associado ao método antes de o lançamento divulgar seu nome/CREF (critério G7 do go/no-go) | [Q1] |
| LGPD | Dados de saúde (anamnese, condições clínicas) são dado sensível; sem SOC2/ISO 27001/HIPAA/PCI-DSS formalmente adotado | [Q1] |

## Scope Boundary Decisions

| Item | Decision | Source |
|------|----------|--------|
| Extração do portal (monorepo split: `apps/web` + `apps/portal`) | Fora de escopo deste MVP; documentar como débito técnico (ADR) e decidir quando fazer depois do lançamento | [Q5] |
| Classificação automática (12 grupos) | Mantida no escopo do MVP, sem plano de contingência formal | [Q2] |

## Assumptions & Open Questions

None.
