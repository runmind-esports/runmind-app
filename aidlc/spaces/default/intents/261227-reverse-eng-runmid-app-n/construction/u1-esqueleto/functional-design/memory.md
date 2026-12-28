<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-27T19:58:11Z — Faixa de erro na L1 no lugar da L6 do contrato 5, provisório até a U2.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-27T19:58:11Z — Fluxo pendente do Google gravado no armazenamento seguro (sem tokens) para sobreviver ao processo encerrado; custo: um arquivo a mais para limpar no cancelamento e na expiração.
- 2026-12-27T19:58:11Z — Android conta volta ao primeiro plano sem retorno em 3 s como cancelamento; um retorno tardio é descartado e o corredor toca de novo (observação não bloqueante da segunda revisão).

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
