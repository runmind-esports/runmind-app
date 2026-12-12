---
phase: 261212-fh3-landing-page-polish-invisible-cta-fix-re
plan: 01
subsystem: ui
tags: [nextjs, react, tailwind, landing-page, copy-fix]

# Dependency graph
requires: []
provides:
  - Legible CTA button (green fill, dark text) in Features section "Pronto para correr?" card
  - Honest feature ticker (no fabricated product claims)
  - Real step interactivity in "Como funciona" section (click-to-highlight via activeStep state)
  - Single consolidated "Pro" pricing card driven by a billing-cycle toggle (monthly/semestral/yearly)
  - Honest hero copy (no fabricated "+1.200 corredores" claim)
  - Footer with no dead social links and real in-page anchors for the Produto column
affects: [landing-page, marketing-copy]

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "Module-level const + useState pairing for interactive, data-driven UI sections (howItWorksSteps + activeStep, proPlansByCycle + billingCycle)"

key-files:
  created: []
  modified:
    - src/app/page.tsx

key-decisions:
  - "Consolidated 3 near-duplicate Pro PricingCards into 1 card + billing-cycle toggle (monthly/semestral/yearly), defaulting to semestral (previously the hardcoded 'featured' option)"
  - "Produto footer column now maps over {label, href} objects pointing to real in-page anchors (#features, #how, #integrations, #plans, #faq) instead of bare '#'"
  - "Left 'Empresa' footer column untouched per plan scope (needs real pages first)"

patterns-established:
  - "Interactive, repeatable list sections (steps, pricing tiers) should be backed by a module-level data const + useState selector rather than hardcoded per-item boolean flags"

requirements-completed: [QUICK-261212-fh3]

# Metrics
duration: 8min
completed: 2026-12-12
---

# Quick Task 261212-fh3: Landing Page Polish Summary

**Fixed invisible CTA button, honest ticker/hero copy, real step/pricing interactivity on the public landing page (`src/app/page.tsx`)**

## Performance

- **Duration:** 8 min
- **Started:** 2026-12-12T14:09:00Z
- **Completed:** 2026-12-12T14:17:06Z
- **Tasks:** 3
- **Files modified:** 1

## Accomplishments
- Fixed invisible dark-on-dark CTA button in the Features section's "cta" variant card (now green fill, dark text, matches hero CTA styling)
- Removed stray star emoji from a feature tag, fabricated "+1.200 corredores" social-proof claim, dead social icon links (X/Instagram/Threads → "#"), and fabricated ticker items ("Dashboard Pessoal", "Eventos de Corrida")
- Made the "Como funciona" 3-step list genuinely interactive — clicking a step now calls `setActiveStep` and visually highlights the clicked step instead of permanently showing step 1 as active
- Consolidated 3 near-duplicate "Pro" pricing cards (differing only in badge/price/subtitle) into 1 card driven by a 3-option billing-cycle toggle (Mensal/Semestral/Anual), defaulting to Semestral
- Wired the footer "Produto" column links to real in-page anchors (#features, #how, #integrations, #plans, #faq) instead of dead "#" links

## Task Commits

Each task was committed atomically:

1. **Task 1: Mechanical fixes — invisible CTA, stray emoji, ticker honesty, fake social proof, dead footer links** - `0f68414` (fix)
2. **Task 2: Real step interactivity in "Como funciona" section** - `05be1c4` (feat)
3. **Task 3: Consolidate 3 duplicate "Pro" pricing cards into 1 Pro card + billing-cycle toggle** - `4d4348f` (feat)

**Plan metadata:** pending (docs: complete plan — committed by orchestrator)

## Files Created/Modified
- `src/app/page.tsx` - Landing page: fixed invisible CTA, removed stray emoji/fabricated claims/dead links, added `howItWorksSteps` + `activeStep` state for step interactivity, added `proPlansByCycle` + `billingCycle` state for pricing consolidation

## Decisions Made
- Billing-cycle toggle defaults to `semestral` (matches the previous hardcoded "featured"/"Mais popular" card, preserving the existing default user-facing price point)
- `howItWorksSteps` placed immediately before `const faqs` (module-level const tier), per the plan-checker's note resolving the FAQItem-component-is-between-them ambiguity — functionally equivalent, no behavior change

## Deviations from Plan

None - plan executed exactly as written. All 5 find/replace edits in Task 1 matched the live file character-for-character; Task 2 and Task 3 code blocks applied verbatim.

## Issues Encountered

None.

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Landing page now passes `npm run lint` (only pre-existing, unrelated `<img>` LCP warnings) and `npm run build` (compiles, typechecks, and statically generates all 17 routes successfully)
- All 7 design-critique fixes verified via grep assertions specified in the plan (0 occurrences of `+1.200 corredores`, `⭐`, and the 3-social-icons array; exactly 1 `PricingCard` with `name="Pro"`; `howItWorksSteps` and `proPlansByCycle` present and wired)
- Manual spot-check recommended via `npm run dev` to visually confirm step-click and billing-cycle-click interactions (automated verification confirms the wiring; visual confirmation is a nice-to-have, not a blocker)
- No blockers for future landing-page work

---
*Phase: 261212-fh3-landing-page-polish-invisible-cta-fix-re*
*Completed: 2026-12-12*

## Self-Check: PASSED

- FOUND: src/app/page.tsx
- FOUND: .planning/quick/261212-fh3-landing-page-polish-invisible-cta-fix-re/261212-fh3-SUMMARY.md
- FOUND: 0f68414 (Task 1 commit)
- FOUND: 05be1c4 (Task 2 commit)
- FOUND: 4d4348f (Task 3 commit)
