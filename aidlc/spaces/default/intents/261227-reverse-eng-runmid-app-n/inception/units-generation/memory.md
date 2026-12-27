<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-27T18:00:00Z — AppShell vai na U1 com rotas e abas vazias; cada unidade de tela registra a própria rota. Isso evita que a U1 dependa de todas as unidades de tela (o catálogo tem AppShell → todos os blocos).
- 2026-12-27T18:00:00Z — Backend (U3, U4) e web (U5) sem aresta para as unidades do app, porque os testes do app usam dublês (Q6: só dependência de código); aparecem como pontos de integração.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-27T18:00:00Z — A pergunta de aprovação do plano disse "11 de tela"; o plano tem 10 unidades ui, 2 service e 2 packaging (14 no total). A tabela mostrada ao usuário estava certa.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-27T18:00:00Z — U1 grande (XL) por escolha do usuário (Q3: A): prova sessão, refresh, 426 e chat-agent cedo, ao custo de uma primeira unidade mais longa.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-27T18:00:00Z — R-01 (retorno do Google por runmind:// sem state) fica para o Contract Design; R-02 vira escopo de U3 e U4.
