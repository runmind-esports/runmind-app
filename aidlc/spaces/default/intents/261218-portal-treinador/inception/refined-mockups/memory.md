<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-12-19T15:36:31Z — screen-reader/zoom testing deferred to Build and Test; no concrete accessibility NFR target was set, so this stage only documents the intent, not a verified pass.
- 2026-12-19T15:41:00Z — added the "Tentar novamente" retry button to the error banner (mockups.md, interaction-spec.md, design-system-mapping.md) to resolve the reviewer's Critical finding that the Q5 design contradicted the already-approved AC1.1.5; also added TriageCaseTable/ExceptionsQueueList component specs to close the Minor gap.
