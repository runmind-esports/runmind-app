# Scope Document — Portal do Treinador (RunMind)

Baseado em `intent-statement.md`, `feasibility-assessment.md` e `constraint-register.md`
(Intent Capture e Feasibility & Constraints).

## Scope IN (MVP)

Todas as 6 capacidades abaixo são **Must Have** — nenhuma pode faltar para os critérios G2 e
G3 do go/no-go de 02/01/2027. [Q1], [Q2]

| Capacidade | Status atual | MoSCoW |
|------------|---------------|--------|
| Editor de perfis e regras (perfil + atleta) | Já construído | Must Have |
| Classificação automática em 1 de 12 grupos (anamnese + teste de 3km) | Não construído | Must Have |
| Prescrição padrão de 12 semanas por grupo, com aceite/ajuste do Joelson | Não construído | Must Have |
| Atribuição manual de grupo por atleta (fallback/override) | Já construído | Must Have |
| Aba de alertas de triagem de segurança clínica | Não construído | Must Have |
| Fila de exceções consolidada | Parcial (hoje só status por regra) | Must Have |

## Scope OUT (não neste MVP)

- Biblioteca de treinos completa (25-40 templates) — pós-beta
- Voz do Joelson (respostas por áudio) integrada à Kili — pós-lançamento
- Rastreamento de conformidade regra×treino prescrito — Fase 2+
- Subgrupos de refinamento dentro dos 12 grupos — após o 1º ciclo completo
- Planos de montanha/ultra — fase própria, depois

[Q1]

## Non-Functional Priorities

Segurança/proteção de dados (LGPD, dados de saúde), disponibilidade (lançamento ao vivo, sem
downtime tolerável) e latência (resposta da Kili no WhatsApp em tempo hábil). [Q1]

## Sequencing

**Risco primeiro**: a classificação automática entra primeiro no sequenciamento, por carregar
a maior incerteza (depende de decisões de método do Joelson ainda pendentes — ver R1 no
raid-log.md). Isso dá a maior folga de tempo possível para ajustes antes do go/no-go. [Q3]

### Dependency Chain

1. **Atribuição manual de grupo** (já existe) — serve de fallback enquanto a classificação
   automática não está pronta.
2. **Classificação automática** — depende das decisões de método do Joelson (cutoffs de 3km,
   fórmula de zonas).
3. **Prescrição por grupo** — depende de uma classificação (automática ou manual) já existir.
4. **Triagem de segurança clínica** e **Fila de exceções consolidada** — podem ser construídas
   em paralelo, sem depender da classificação.

[Q5]

## Timeline

Apenas os marcos gerais se aplicam a este escopo — não há prazo específico amarrado a uma
capacidade individual: go/no-go em 02/01/2027, code freeze em 31/12/2026, lançamento em
04/01/2027. [Q4]

## Assumptions & Open Questions

None.
