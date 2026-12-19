# RAID Log — Portal do Treinador (RunMind)

## Risks

| ID | Risk | Impact | Mitigation / Decision | Source |
|----|------|--------|------------------------|--------|
| R1 | As decisões de método do Joelson que faltam (cortes de tempo do teste de 3km por nível/distância — OQ-B-9; fórmula de conversão de pace em zonas — OQ-B-3) não chegam a tempo de 30/12/2026, atrasando a classificação automática e o critério G2 do go/no-go | Alto | Aceito sem plano de contingência formal — o cronograma assume que as decisões chegam a tempo | [Q2] |
| R2 | Dados de saúde (LGPD) trafegam com secrets (connection string do banco, JWT signing secret) ainda em env var, não em Secret Manager | Alto | Mitigado — migração para o Secret Manager do GCP decidida como obrigatória antes do lançamento | [Q3] |
| R3 | Ausência de gate de CI permite merge/deploy sem os testes do runmid-api passando, próximo ao code freeze | Médio | Mitigado — gate de CI (required check) decidido como obrigatório antes de 31/12/2026 | [Q4] |
| R4 | Disponibilidade limitada do Joelson (~8h/semana na Fase 1) coincide com o período de festas, podendo atrasar a revisão/aprovação dos 12 planos-base | Médio | Aceito — mantido o plano de 12 grupos completos até 30/12; nenhuma mudança no plano de entrega | [Q6] |

## Assumptions

| ID | Assumption | Source |
|----|------------|--------|
| A1 | O Joelson disponibiliza as decisões de método pendentes (cortes de 3km, fórmula de zonas) a tempo de 30/12/2026, sem a necessidade de um plano de contingência formal | [Q2] |

## Issues

Nenhum issue bloqueante identificado neste intake.

## Dependencies

| ID | Dependency | Detail | Source |
|----|------------|--------|--------|
| D1 | Decisões de método do Joelson | A classificação automática em 1 de 12 grupos depende das decisões ainda pendentes do Joelson (cutoffs de 3km, fórmula de zonas) | [Q2] |
| D2 | Contrato do RT assinado | A divulgação pública do nome/CREF do Joelson (critério G7 do go/no-go) depende do contrato do RT estar assinado | [Q1] |
| D3 | Migração de secrets para o Secret Manager do GCP | Precede com segurança o tráfego de dados de saúde (LGPD) no lançamento | [Q3] |
| D4 | Gate de CI obrigatório | Precede o code freeze de 31/12/2026 | [Q4] |

## Assumptions & Open Questions

None.
