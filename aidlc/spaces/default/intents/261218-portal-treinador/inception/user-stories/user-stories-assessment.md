# User Stories — Assessment

## Decision

**Execute.**

## Rationale

O Portal do Treinador é uma feature user-facing com um persona primário claro (Joelson, o
Responsável Técnico) operando 4 fluxos de negócio novos e complexos (classificação automática,
prescrição por grupo, triagem clínica, fila de exceções), cada um com múltiplos estados de tela
(vazio, carregando, sucesso, erro, parcial) e regras de negócio não triviais (propagação
retroativa de edição de plano, fallback manual, autonomia de publicação). Não é refatoração,
bugfix isolado, ou trabalho de infraestrutura.

## Factors Considered

- Projeto: feature nova sobre produto existente (brownfield), não infraestrutura.
- Escopo user-facing: sim — 4 telas novas, navegação lateral nova.
- Personas: Joelson (RT, usuário direto); Corredor (beneficiário indireto, afetado pela
  classificação/prescrição sem interagir com o portal).
- Complexidade de negócio: alta — FR2 (classificação com parâmetros ainda incertos), FR3
  (propagação retroativa de plano), FR4 (triagem clínica sem SLA formal).
- Coordenação cross-team: não aplicável (projeto solo), mas cross-sistema (runmid-api,
  possivelmente chat-agent para a Kili).

## Key Areas Where Stories Add Value

- Tornar explícito o comportamento de propagação retroativa do plano-base (FR3.2) como
  cenários Given/When/Then, já que é uma regra de negócio sutil que um requisito em prosa não
  deixa totalmente acionável para o desenvolvedor.
- Detalhar os 5 estados de tela (vazio/carregando/sucesso/erro/parcial) por capacidade, que o
  requirements.md não cobre no nível de critério de aceitação.
- Tornar testável o fallback de classificação manual quando a automática falha (FR2.3).
