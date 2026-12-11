---
phase: quick
plan: 261211-kvn
subsystem: ui
tags: [nextjs, react, tailwind, copy-fix, landing-page, runpoints]

# Dependency graph
requires: []
provides:
  - RunPoints explainer paragraph in the landing page pricing section
  - Consistent RunPoints copy in LowRunPointsCard's zero-points state
affects: [landing-page, runPoints-feature]

# Tech tracking
tech-stack:
  added: []
  patterns: []

key-files:
  created: []
  modified:
    - src/app/page.tsx
    - src/features/runPoints/components/LowRunPointsCard.tsx

key-decisions:
  - "Reused the sibling paragraph's exact Tailwind classes for the new explainer line, adding mt-2 for spacing, to keep visual consistency with zero new design tokens"

patterns-established: []

requirements-completed: []

# Metrics
duration: ~5min
completed: 2026-12-11
---

# Quick Task 261211-kvn: Add RunPoints Explainer + Fix Calorias Copy Bug Summary

**Added a plain-language RunPoints explainer to the landing pricing section and fixed a leftover "calorias" string in LowRunPointsCard's zero-points state so both surfaces consistently use RunPoints terminology.**

## Performance

- **Duration:** ~5 min
- **Completed:** 2026-12-11T18:05:52Z
- **Tasks:** 2/2 completed
- **Files modified:** 2

## Accomplishments
- Landing page pricing section (`id="plans"`) now explains what RunPoints are before showing per-plan feature lists, closing a confusion gap for visitors with no app context.
- `LowRunPointsCard` zero-points state no longer shows the old mana/kcal-era "Suas calorias do dia acabaram" string; it now matches the RunPoints terminology used in the `currentPoints > 0` branch.

## Task Commits

Each task was committed atomically:

1. **Task 1: Add RunPoints explainer to landing pricing section** - `7ff2c95` (feat)
2. **Task 2: Fix calorias copy bug in LowRunPointsCard zero-points state** - `293c7c7` (fix)

_Note: no TDD tasks in this plan; each task is a single commit._

## Files Created/Modified
- `src/app/page.tsx` - Added a new `<p>` explainer paragraph in the Pricing section header block, immediately after the existing subtitle, explaining RunPoints as the daily AI-interaction credit that resets daily. PricingCard props, prices, and grid layout unchanged.
- `src/features/runPoints/components/LowRunPointsCard.tsx` - Replaced "Suas calorias do dia acabaram" with "Seus RunPoints do dia acabaram" in the `currentPoints === 0` branch. Same `className`, same JSX structure; `currentPoints > 0` branch, `getResetLabel`, and the upgrade button logic untouched.

## Decisions Made
- Reused the exact Tailwind classes of the sibling subtitle paragraph for the new explainer text (`text-[14px] sm:text-base font-light leading-[1.7] sm:leading-[1.75] text-[#6B7088]`), adding `mt-2` for breathing room, instead of introducing new styling.

## Deviations from Plan

None - plan executed exactly as written.

## Verification Results

- `grep -c "RunPoints é seu crédito" src/app/page.tsx` → 1 (matches plan's automated verify)
- `grep -c "Suas calorias do dia acabaram" src/features/runPoints/components/LowRunPointsCard.tsx` → 0
- `grep -c "Seus RunPoints do dia acabaram" src/features/runPoints/components/LowRunPointsCard.tsx` → 1
- `npm run lint` → passes with only pre-existing `@next/next/no-img-element` warnings in unrelated files (no errors, nothing new introduced)
- `npm run build` → compiles successfully, type-checks pass, all 17 routes generated, no new errors or warnings tied to the modified files

## Known Stubs

None - both changes are static, hardcoded PT-BR copy strings with no data wiring involved.

## Self-Check: PASSED

- FOUND: src/app/page.tsx (contains "RunPoints é seu crédito")
- FOUND: src/features/runPoints/components/LowRunPointsCard.tsx (contains "Seus RunPoints do dia acabaram")
- FOUND: commit 7ff2c95
- FOUND: commit 293c7c7
