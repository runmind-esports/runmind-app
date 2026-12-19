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
- 2026-12-19T15:45:39Z — ExceptionsQueueComponent's real-time 3-way aggregation (no cache) may need a performance review once real data volume exists; flag to NFR Requirements/Design if query latency becomes an issue.
- 2026-12-19T15:52:00Z — fixed ADR-001's unexplained Grupo/CoachingProfile boundary (reviewer Critical finding) by adding an explicit Grupo.nivel→CoachingProfile.slug mapping, confirmed by the user; also fixed US1.1/US1.2 traceability targets and added ADR-004 for ClinicalTriageComponent.
