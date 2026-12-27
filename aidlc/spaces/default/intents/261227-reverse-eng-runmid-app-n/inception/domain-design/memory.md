<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-12-27T19:10:00Z — Q8 respondida com texto livre ("nao existe usuarios ainda no web"); li como ausência de usuários a migrar, o que retira W14 e a restauração automática. Não pedi confirmação extra porque a resposta foi direta e o resumo foi confirmado.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-12-27T19:10:00Z — Duas respostas (Q7, Q8) corrigem requisitos e histórias já aprovados (FR8.2, NFR3, FR2.8, FR9.4); registrei as correções em components.md e em ADR-007/ADR-008, sem editar os artefatos das etapas anteriores.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-12-27T19:10:00Z — Para evitar ciclos, criei AppPreferences (AppShell e Account) e pus a renovação na Session e a reautenticação no Login (ADR-009, ADR-010); custa dois blocos pequenos e um cliente HTTP só para o refresh.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-27T19:10:00Z — NFR7/AC12.1.3 (comparação com o Capacitor) e FR12.4 (RevenueCat) perdem referência sem usuários; FR12.1/FR12.2 ainda citam Saúde. Levar a NFR Requirements.
