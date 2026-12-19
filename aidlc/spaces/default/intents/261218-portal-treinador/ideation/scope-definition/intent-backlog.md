# Intent Backlog — Portal do Treinador (RunMind)

Backlog priorizado (proto-Units) derivado de `scope-document.md`. Ordem de construção segue o
sequenciamento risco-primeiro e a cadeia de dependências confirmada. [Q3], [Q5]

| # | Item | MoSCoW | Depende de | Valor para | Rationale |
|---|------|--------|------------|------------|-----------|
| 1 | Classificação automática (anamnese + teste de 3km → 1 de 12 grupos) | Must Have | — (depende de decisões externas do Joelson, não de outro item do backlog) | Corredor, sistema | Maior incerteza técnica e de método; entra primeiro para dar folga de tempo antes do go/no-go (R1 no raid-log.md) |
| 2 | Atribuição manual de grupo por atleta (fallback/override) | Must Have | Já construído — mantido como fallback do item 1 | Joelson | Garante que o lançamento não trava se a classificação automática não estiver pronta a tempo |
| 3 | Prescrição padrão de 12 semanas por grupo, com aceite/ajuste do Joelson | Must Have | Item 1 ou 2 (uma classificação precisa existir) | Joelson, corredor | É o mecanismo central pelo qual o Joelson revisa o método em escala (por grupo, não por atleta) |
| 4 | Aba de alertas de triagem de segurança clínica | Must Have | Nenhuma dependência de backlog — pode rodar em paralelo | Corredor, Joelson | Critério G3 do go/no-go; fluxo de acolhimento e disclaimer já confirmado na reunião de 18/12 |
| 5 | Fila de exceções consolidada | Must Have | Nenhuma dependência de backlog — pode rodar em paralelo | Joelson | Hoje só há status por regra; consolidar numa fila única reduz o esforço de revisão do Joelson |
| 6 | Editor de perfis e regras (perfil + atleta) | Must Have | Já construído | Joelson | Já em produção; mantido como base sobre a qual os demais itens se apoiam |

## Value Stream Map

```
Corredor faz onboarding + teste de 3km
        │
        ▼
Classificação automática (1) ──fallback──> Atribuição manual (2)
        │
        ▼
Prescrição por grupo (3) ◄── Joelson revisa/ajusta por grupo
        │
        ▼
Corredor recebe plano seguro e adequado
        │
   (em paralelo, a qualquer momento do fluxo)
        ▼
Triagem de segurança (4) ──> Fila de exceções (5) ──> Joelson decide caso a caso
```

[Q5]

## Assumptions & Open Questions

None.
