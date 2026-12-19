# Code Summary — Portal do Treinador (RunMind)

Zero-Unit (express-scope) Code Generation build across two repos, executed per the 12-step
approved plan in `code-generation-plan.md`.

## Files created/modified

### Backend — `runmid-api` (Go/Gin, hexagonal: `domain`/`ports`/`usecases`/`adapters`)

**`internal/classification/`** (new — ClassificationComponent, FR2)
- `domain/classification.go` — `Classification` entity, `Status`, `Nivel*`/`Distancia*` constants
- `domain/config.go` — `Config`/`ZonePercentages`, `Nivel()` cutoff logic, `ZonaPaces()` formula
- `domain/errors.go` — `ErrClassificationNotFound`
- `ports/repository.go` — `Repository`, `GroupResolver` (classification's dependency on
  GroupManagement, components.md)
- `usecases/classify.go`, `usecases/get_classification.go`
- `usecases/classify_test.go` — 4 tests
- `adapters/config.go` — `LoadConfigFromEnv` (cutoffs/zone formula from env vars, FR2.2)
- `adapters/postgres_repo.go`, `adapters/dto.go`, `adapters/handler.go`

**`internal/groupmanagement/`** (new — GroupManagementComponent, FR1.3/FR3)
- `domain/grupo.go` — `Grupo`, `Nivel*`/`Distancia*` constants (mirrors classification's, ADR-001)
- `domain/atribuicao_manual.go` — `AtribuicaoManual`
- `domain/errors.go` — `ErrGroupNotFound`
- `ports/repository.go` — `Repository`, `ClassificationReader` (GroupManagement's dependency on
  Classification for the "estado misto" roster, FR2.4)
- `usecases/list_groups.go`, `usecases/get_group_detail.go`, `usecases/update_plan.go`,
  `usecases/assign_manual.go`
- `usecases/usecases_test.go` — 5 tests
- `adapters/postgres_repo.go` (seeds 12 fixed Grupos at `InitSchema`), `adapters/dto.go`,
  `adapters/handler.go`

**`internal/clinicaltriage/`** (new — ClinicalTriageComponent, FR4)
- `domain/triage_case.go` — `TriageCase`, `Status`
- `domain/errors.go` — `ErrTriageCaseNotFound`, `ErrInvalidStatus`
- `ports/repository.go`
- `usecases/register_case.go`, `usecases/list_cases.go`, `usecases/get_case.go`,
  `usecases/update_case.go`
- `usecases/usecases_test.go` — 4 tests
- `adapters/postgres_repo.go`, `adapters/dto.go`, `adapters/handler.go`

**`internal/exceptionsqueue/`** (new — ExceptionsQueueComponent, FR5, ADR-002: pure aggregator,
no own entity, no postgres repo)
- `ports/sources.go` — `ClassificationSource`, `GroupSource`, `TriageSource`
- `usecases/list_exceptions.go` — `ListExceptionsUseCase`, urgency ranking
- `usecases/list_exceptions_test.go` — 3 tests
- `adapters/dto.go`, `adapters/handler.go`

**Modified**
- `cmd/api/main.go` — wires the 4 new repos/use cases/handlers; registers their routes on the
  existing `trainerGroup` (same group `coachingHandler` already uses, gated by
  `JWTAuth` + `RequireRole("trainer")`)

### Frontend — `runmid-app` (Next.js 14 feature module)

**`src/features/portal-trainer/`** (new)
- `types/trainer.types.ts`
- `services/groupsApi.ts`, `services/classificationApi.ts`, `services/triageApi.ts`,
  `services/exceptionsApi.ts`
- `hooks/useGroups.ts` (`useGroups`, `useGroupDetail`), `hooks/useTriageCases.ts`,
  `hooks/useExceptionsQueue.ts`
- `components/GroupCard.tsx`, `components/ExceptionsCounter.tsx`, `components/GroupsDashboard.tsx`
  (Tela 1), `components/PlanEditModal.tsx`, `components/AthleteRow.tsx`,
  `components/ProfileRulesPanel.tsx`, `components/GroupDetailPage.tsx` (Tela 2),
  `components/TriageCaseModal.tsx`, `components/TriagePage.tsx` (Tela 3),
  `components/ExceptionsQueueList.tsx`, `components/ExceptionsQueuePage.tsx` (Tela 4)
- `index.ts` (barrel)

**`src/app/portal/trainer/`**
- `layout.tsx` (new) — auth check (`role === 'trainer'`) + `PortalSidebar`, mirrors the
  `(admin)` route group's `layout.tsx`
- `page.tsx` (modified) — now renders `GroupsDashboard` (Dashboard); the auth check/rail that
  used to live here moved into the new `layout.tsx`
- `groups/[id]/page.tsx` (new) — `GroupDetailPage`
- `exceptions/page.tsx` (new) — `ExceptionsQueuePage`
- `triage/page.tsx` (new) — `TriagePage`

**Modified**
- `src/features/portal-auth/components/PortalSidebar.tsx` — now role-aware: 4 trainer nav items
  (Dashboard, Grupos, Fila de Exceções, Triagem de Segurança) when `role === 'trainer'`, the
  existing 2 admin items otherwise (FR1/AC1.1.1)
- `src/features/portal-coaching/index.ts` — barrel now also exports `RuleCard`/`RuleModal` so
  `ProfileRulesPanel` can reuse them (FR1.3)

## Key implementation decisions

- **Cross-component dependencies via structural typing, not shared interfaces/imports.**
  `ClassificationComponent` needs to resolve a `Grupo` from `GroupManagementComponent`, and
  `GroupManagementComponent` needs to list automatic classifications for its "estado misto"
  roster — and `ExceptionsQueueComponent` needs read access to all three. Each narrow
  dependency is declared as a Go interface in the *consumer's* `ports` package (e.g.
  `classification/ports.GroupResolver`, `groupmanagement/ports.ClassificationReader`,
  `exceptionsqueue/ports.{ClassificationSource,GroupSource,TriageSource}`); the producer's
  `PostgresRepository` satisfies it structurally, with no import in either direction beyond
  what `components.md`'s dependency graph already allows. This avoids any import cycle while
  keeping the components as decoupled as the domain design requires.
- **FR2.2 configurability without a new persisted field.** The 3km-time cutoffs and the
  pace-to-zone formula are loaded from environment variables with placeholder defaults
  (`adapters.LoadConfigFromEnv`) — never hardcoded constants. The derived zone paces
  (`zonaPaces`) are computed and returned in the API response but never persisted, since
  `components.md`'s `Classification` entity only lists `metodo` as configurable-method
  provenance (the plan's one named Assumption) — adding a `zonaPaces` column would have been
  an unapproved data-model addition.
- **12 fixed Grupos seeded at `InitSchema`**, mirroring `coaching`'s profile-seeding pattern —
  `nivel` values (`inicio`/`base`/`estruturado`) are byte-for-byte the same as the existing
  `coaching_profiles.slug` values (ADR-001); the frontend uses that equality directly
  (`ProfileRulesPanel`) instead of a backend call to resolve the profile for a group's level.
- **"Dashboard" and "Grupos" nav items both route to `/portal/trainer`.** The plan's Step 8
  builds a single `GroupsDashboard.tsx` combining the exceptions counter (FR1.1) and the
  12-group grid (FR1.2) — there is no separate grupos-listing screen. The two nav items are
  kept distinct per FR1's literal 4-item requirement by giving them independent active-state
  logic: "Dashboard" highlights only at the exact root, "Grupos" highlights while browsing any
  `/portal/trainer/groups/*` detail page.
- **AC1.1.5's error-with-retry-and-stale-value behaviour** is implemented by leaning on React
  Query's default caching: a failed background refetch does not clear the previously-cached
  `data`, so `useGroups`/`useExceptionsQueue` expose `isError` alongside the still-present last
  good value, and `refetch` powers the "Tentar novamente" button.
- **Hand-rolled modal overlay, not Radix Dialog**, for `PlanEditModal`/`TriageCaseModal`.
  `design-system-mapping.md` describes these as reusing "Radix `Dialog` (já usado em
  `RuleModal`)", but the actual `RuleModal.tsx` in this codebase is a hand-rolled
  `fixed inset-0` overlay div — `@radix-ui/react-dialog` is not a project dependency. Matched
  the real existing pattern over the design doc's description, per
  `code-generation-guide.md`'s "scan existing code for conventions before generating new code."
- **`POST /api/v1/trainer/triage`** (register a new case) was added even though Step 3's
  one-line endpoint list only names `GET`/`GET/:id`/`PATCH` — the same step's prose explicitly
  lists "registrar sinal" as a usecase responsibility, and without a create endpoint the
  capability would be unreachable from this repo.
- **No field/table beyond the plan's one named Assumption** (`Classification.metodo`).
  `Grupo`, `AtribuicaoManual` and `TriageCase` carry exactly the attributes
  `domain-design/components.md` lists for each entity — no `created_at`/`updated_at` columns
  were added where the component catalogue didn't name them (e.g. `groups` has no timestamp
  columns at all).

## Test coverage summary

Backend (Go) — test-after, Minimal strategy (1+ happy-path test per component, plus error/edge
cases per the construction-phase Testing Standards):

| Package | Tests | Covers |
|---|---|---|
| `classification/usecases` | 4 | FR2 happy path (nivel+grupo resolution), fallback on missing 3km result, fallback on invalid distância, not-found |
| `groupmanagement/usecases` | 5 | FR3 publish-plan happy path + not-found, FR2.3 manual-assign happy path + not-found, FR2.4 estado-misto aggregation |
| `clinicaltriage/usecases` | 4 | FR4 register happy path, update (laudo+status) happy path, invalid-status error, not-found |
| `exceptionsqueue/usecases` | 3 | FR5 3-source aggregation+ranking, urgência filter, empty queue |
| **Total** | **16** | |

Command run (exactly as specified in `unit-test-instructions.md`), from `runmid-api` root:

```
go test ./internal/classification/... ./internal/groupmanagement/... ./internal/clinicaltriage/... ./internal/exceptionsqueue/...
```

Result: **PASS** — all 16 tests green.

Regression check (brownfield safeguard — full existing suite, unchanged):

```
go test ./...
```

Result: **PASS** — every pre-existing package (`coaching`, `portal`, `user`, `whatsapp`,
`whatsappdevice`, `subscription`, `shared`, `googlehealth`, `pkg/*`) still green; no
regressions introduced.

Also run: `go build ./...` (PASS), `go vet ./...` (PASS, no findings).

Frontend (Next.js) — no new automated suite, per the team's affirmed Testing Posture (no test
framework configured in this repo; the team decided not to introduce one for this feature).
Instead:

```
npx tsc --noEmit        # PASS, no type errors
npm run lint             # PASS, only pre-existing @next/next/no-img-element warnings unrelated to this build
npm run build             # PASS — all 4 new routes (/portal/trainer, /portal/trainer/groups/[id],
                           #        /portal/trainer/exceptions, /portal/trainer/triage) compiled
```

Verification of the 5 UAT-relevant acceptance criteria (AC1.1.1-AC1.1.5, AC1.2.x, AC1.3.x,
AC1.4.x, AC1.5.x) is manual/UAT, deferred to Build and Test per the Testing Contract — no
frontend tests were written and left unexecuted; none were planned.

## Deviations from the plan

- **Routing registration**: the plan's Summary/Touches line names
  `runmid-api/internal/portal/adapters/handler.go` as touched for "novas rotas". The 4
  per-step instructions (Steps 1-4) are explicit and unambiguous that each new component owns
  its own `adapters/handler.go` with its own `RegisterRoutes` — exactly mirroring the existing
  `coaching` module. Followed the explicit per-step instructions; did not touch
  `internal/portal/adapters/handler.go`. Routes are registered in `cmd/api/main.go`'s existing
  `trainerGroup` instead, which the plan's Touches list also did not name but is necessarily
  required for the named handlers to be reachable at all (the same composition root that
  already wires `coachingHandler`).
- No other deviations. No new data-model element was added beyond the plan's single named
  Assumption (`Classification.metodo`); no step was skipped or reordered.

## Open items (carried forward, not blocking this build)

- The real 3km-time cutoffs and zone-formula percentages are still pending from Joelson
  (requirements.md Open Questions OQ-B-9/OQ-B-3) — `CLASSIFICATION_CUTOFF_*_SECONDS` and
  `CLASSIFICATION_ZONE_*_PCT` environment variables currently run on placeholder defaults
  documented in `internal/classification/adapters/config.go`. No code change is needed once he
  provides real values — only the env vars need to be set in `.env.production`/Cloud Run.
- Frontend verification (UAT against AC1.1.1-AC1.5.4) is deferred to Build and Test, per the
  Testing Contract.
