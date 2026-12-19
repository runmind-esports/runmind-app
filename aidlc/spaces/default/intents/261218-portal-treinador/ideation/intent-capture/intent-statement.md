# Intent Statement — Portal do Treinador (RunMind)

## Problem Statement

Hoje a Runmind gera planos de treino por IA sem nenhum profissional de educação física
tecnicamente responsável pela prescrição — uma exigência legal (CREF) para operar com
segurança. O Joelson foi definido como Responsável Técnico (RT), mas não existe uma
ferramenta para ele registrar seu método (planos-base, regras de progressão, segurança) de um
jeito que a IA aplique e que ele consiga auditar/ajustar sem montar planilha à mão. Sem isso,
o lançamento de 04/01/2027 não cumpre o critério G2 do go/no-go nem a exigência legal do RT. [Q1]

## Target Customer

Cliente-alvo direto: **Joelson**, o Responsável Técnico (CREF) e Head de Metodologia — precisa
de um canal estruturado para registrar e revisar o método sem montar planilha manual, e de uma
fila única para ver os casos que precisam da sua atenção. [Q1]

Beneficiário indireto: o **corredor**, usuário final do app — recebe um plano seguro e adequado
ao seu momento de treino, assinado tecnicamente por um profissional, sem perceber que existe um
portal e um processo de revisão por trás. [Q1]

## Success Metrics

| Metric | Current State | Target State | Source |
|--------|---------------|---------------|--------|
| Planos-base aprovados | 0/12 | 12/12 | [Q1] |
| Tempo de revisão por corredor novo (Fase 2) | N/A | ~5min/corredor | [Q1] |
| % planilhas aprovadas sem ajuste (Fase 2) | N/A | ≥90% | [Q1] |
| Esforço mensal de revisão (Fase 3) | N/A | ≤6h/mês | [Q1] |

## Initiative Trigger

Duas pressões convergentes: a **exigência regulatória** do CREF para operar com um
Responsável Técnico associado ao método, e o **prazo duro de negócio** do lançamento —
go/no-go em 02/01/2027, congelamento de código em 31/12/2026, lançamento em 04/01/2027. [Q1]

## Initial Scope Signal

**Escopo de trabalho selecionado (workflow-selected):** `mvp`. [scope]

**Fronteira de produto confirmada pelo usuário:** a lista de exclusões já documentada para
esta primeira versão foi confirmada como completa — biblioteca de treinos completa (25-40
templates), voz do Joelson integrada à Kili, rastreamento de conformidade regra×treino
prescrito, subgrupos de refinamento dentro dos 12 grupos, e planos de montanha/ultra ficam
fora deste MVP. [Q4]

As pendências em aberto do Joelson que bloqueiam partes da classificação automática (ex.:
cortes de tempo do teste de 3km por nível/distância, fórmula de conversão de pace em zonas,
dono técnico da automação) são tratadas, neste intake, como **riscos conhecidos a resolver
nas próximas etapas do AI-DLC** (ex.: Requirements Analysis), e não como bloqueadores que
impedem prosseguir agora. [Q5]

## Assumptions & Open Questions

None.
