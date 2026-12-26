# Testing Patterns

**Analysis Date:** 2026-12-26

## Test Framework

**Runner:**
- **None configured.** No Jest, Vitest, Playwright, Cypress, or Testing Library dependency exists in `package.json` (checked both `dependencies` and `devDependencies`).
- No `jest.config.*`, `vitest.config.*`, or `playwright.config.*` file exists anywhere in the repository.
- No `test`, `test:watch`, or `test:coverage` script exists in `package.json`. The only scripts are `dev`, `build`, `lint`, `start`.

**Assertion Library:**
- Not applicable — no test runner means no assertion library is installed.

**Run Commands:**
```bash
# No test commands exist. Available scripts:
npm run dev      # Start development server
npm run build    # Build for production (this is the closest thing to a
                  # correctness check: a failed build catches type errors)
npm run lint     # Run ESLint (next/core-web-vitals)
npm start        # Start production server
```

## Test File Organization

**Location:** Not applicable — zero test files exist.

**Verification method used instead:** `find . -name "*.test.*" -o -name "*.spec.*"` across the entire repository (excluding `node_modules`, `.next`) returns no results. This has been cross-confirmed against the project's own CodeKB (`aidlc/spaces/default/codekb/runmid-app/technology-stack.md`, `code-quality-assessment.md`): "Nenhum teste automatizado existe no repositório."

## Testing Posture (affirmed team practice)

This is a deliberate, affirmed team decision recorded in `aidlc/.aidlc-engine/active-memory/team.md`, not an unnoticed gap:

- **Methodology**: test-after (when any posture applies to a feature's own backend work — the frontend itself has no automated-test floor)
- **Ordering**: manual review and UAT (user-acceptance testing) are the primary quality gate for this frontend. Each delivery phase is verified manually before moving to the next; human verification items are written up as UAT at the end of the phase, not introduced as an automated suite.
- No new automated test suite is to be introduced as part of normal feature work unless the team explicitly decides otherwise.
- `npm run lint` is the only automated gate, and only in the GitHub Actions deploy path (`.github/workflows/deploy.yml`) — it runs `npm ci` then `npm run lint` before the Docker build. The manual deploy path (`cloudbuild.yaml` + `scripts/deploy.sh prod`) skips lint entirely. Both deploy paths skip tests entirely because there are none to run.

**What this means for new work:** do not scaffold a test runner, test config, or `*.test.ts(x)` files speculatively. If a specific phase's plan calls for automated tests (e.g. a `bugfix` or `security-patch` scope per the org-level testing-posture rules), that plan must also introduce the test framework itself — none is pre-wired. Default to manual verification and UAT write-up consistent with the team's affirmed practice above.

## Test Structure

Not applicable — no test files, no suite organization to document.

## Mocking

Not applicable — no mocking framework (`jest.mock`, `vi.mock`, MSW, etc.) exists anywhere in the dependency tree or source.

## Fixtures and Factories

Not applicable — no fixture or factory files exist.

## Coverage

**Requirements:** None enforced. No coverage tool is configured, no coverage threshold exists in any config file, and CI does not compute or gate on coverage.

## Test Types

**Unit Tests:** Not used.

**Integration Tests:** Not used.

**E2E Tests:** Not used. No Playwright/Cypress config, no `e2e/` directory.

**Manual/UAT verification (the de facto test layer):**
- Each feature/phase is verified by hand against the running app (`npm run dev`, or the deployed Cloud Run instance) before being considered done.
- Human verification items are captured as UAT notes at the end of a delivery phase (per the team's affirmed `docs(phase-N): add phase verification report` → `test(phase-N): persist human verification items as UAT` commit pattern referenced in `team.md`).
- Type safety (`strict: true` in `tsconfig.json`) and `npm run build` (which runs the Next.js/TypeScript compiler) act as the main automated correctness backstop in lieu of a test suite — a broken type or unresolved import fails the build before it fails a test.

## Common Patterns

Not applicable — no async testing pattern, no error-testing pattern, since no tests exist. For async/error-handling conventions used in actual application code (not tests), see `CONVENTIONS.md` → "Error Handling" and "Hook Patterns".

## If Introducing Tests

If a future phase decides to introduce automated testing (team decision required — this is an affirmed "no new suite" posture, not a prohibition the team can't revisit):

- This is a Next.js 14 / React 18 / TypeScript project with `@/*` → `./src/*` path aliasing (`tsconfig.json`) — any test runner config must mirror that alias.
- Components are overwhelmingly `'use client'` with hook-based state (`useState`/`useCallback`) or React Query (`useQuery`/`useMutation`) — a DOM-rendering runner (Vitest + Testing Library, or Jest + Testing Library + `next/jest`) fits the existing patterns better than a pure-Node runner.
- Service modules (`*Api.ts`, e.g. `src/features/chat/services/chatApi.ts`) are plain async functions wrapping one of the five axios instances in `src/shared/lib/apiClient.ts` — these are the easiest, highest-value unit-test targets (mock axios, assert request shape and response unwrapping) if a `bugfix` or `security-patch` scope requires a targeted regression test.
- No existing naming/location convention to follow — the team has not yet decided co-located (`Component.test.tsx` beside `Component.tsx`) vs. a separate `__tests__/` tree. Raise this as an open question in the relevant phase plan rather than guessing silently.

---

*Testing analysis: 2026-12-26*
