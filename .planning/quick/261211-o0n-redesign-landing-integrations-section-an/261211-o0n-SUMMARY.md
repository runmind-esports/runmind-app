---
phase: quick-261211-o0n
plan: 01
subsystem: ui
tags: [nextjs, react, tailwind, landing-page, accordion]

requires: []
provides:
  - Full-width Strava integration card on landing page (replaces broken half-empty card)
  - Dashed "coming soon" row for Garmin/Apple Health on Integrations section
  - FAQ accordion section (8 items) with cross-references to /privacy and #plans
  - "Dúvidas" desktop nav link scrolling to new FAQ section
affects: [landing-page, marketing]

tech-stack:
  added: []
  patterns:
    - "Accordion pattern via CSS grid-rows transition (grid-rows-[0fr] -> grid-rows-[1fr]) for smooth collapse/expand without JS height measurement"

key-files:
  created: []
  modified:
    - src/app/page.tsx

key-decisions:
  - "Used CSS grid-rows-[0fr]/grid-rows-[1fr] transition for FAQ accordion instead of max-height hack, avoiding janky animation on variable-length answers"
  - "Kept full-width Strava card inside existing max-w-[1200px] container rather than introducing a new wrapper, matching surrounding section conventions"

patterns-established:
  - "FAQ data as typed const array ({ question: string; answer: React.ReactNode }[]) colocated above the page component, mirroring existing inline-data patterns (tickerItems, pricing features)"

requirements-completed: [QUICK-261211-o0n]

duration: 8min
completed: 2026-12-11
---

# Phase quick-261211-o0n Plan 01: Landing Integrations Redesign + FAQ Section Summary

**Replaced the half-empty Strava integration card with a full-width feature card + coming-soon row, and shipped a new 8-item FAQ accordion section with nav link, all in `src/app/page.tsx`**

## Performance

- **Duration:** 8 min
- **Started:** 2026-12-11T20:15:00Z (approx)
- **Completed:** 2026-12-11T20:23:50Z
- **Tasks:** 2
- **Files modified:** 1 (`src/app/page.tsx`)

## Accomplishments
- Fixed visual bug where removing Google Health left a lonely half-empty Strava card in the Integrations section — replaced with a full-width card (icon badge, "Integração ativa" eyebrow, heading, description, 3-column stat grid for Pace/Frequência cardíaca/Histórico completo) plus a dashed-border "Garmin e Apple Health — chegando em breve" row
- Fully removed the now-unused `IntegrationCard` component definition (zero remaining references)
- Added a new `FAQItem` accordion component using local `useState` + CSS grid-rows transition for smooth expand/collapse
- Added a typed `faqs` data array (8 entries), two of which embed inline `<Link href="/privacy">` and `<a href="#plans">` cross-references
- Rendered a new `<section id="faq">` between Testimonials and the CTA Banner, mapping over `faqs`
- Added a "Dúvidas" link to the desktop nav that anchors to `#faq`

## Task Commits

Each task was committed atomically:

1. **Task 1: Redesign Integrations section and remove dead IntegrationCard component** - `e48e2ad` (fix)
2. **Task 2: Add FAQ accordion component, data, section, and nav link** - `9e445c4` (feat)

**Plan metadata:** (pending — orchestrator commits SUMMARY.md/STATE.md separately)

## Files Created/Modified
- `src/app/page.tsx` - Redesigned Integrations section markup; removed `IntegrationCard`; added `FAQItem` component, `faqs` data, new FAQ `<section id="faq">`, and "Dúvidas" nav link

## Decisions Made
- Used CSS `grid-rows-[0fr]`/`grid-rows-[1fr]` transition for the FAQ accordion instead of a max-height-based animation, since answer length varies across the 8 FAQ entries and this pattern avoids clipping or guessing a max height.
- Wrapped the FAQ item list in a `max-w-[760px] mx-auto` container (not explicitly specified in the plan prose) to keep accordion line length readable on wide viewports — the plan only mandated a `flex flex-col gap-3` container around `faqs.map(...)`, which is preserved as the inner wrapper.

## Deviations from Plan

**1. [Clarification - not a deviation] Plan referenced a "task brief" with exact verbatim code (CHANGE 1, CHANGE 2a/2b/2c) that was not embedded in PLAN.md as literal code blocks — only described in prose with exact anchor points, component names, and structural requirements.** Implemented markup from the detailed prose spec, matching existing design conventions in the file (border radii, color tokens, spacing scale, icon/eyebrow patterns used by `FeatureCard`, `PricingCard`, and the dashboard KPI grid) since no literal source was available to paste verbatim. All must-have truths and done criteria (grep checks, lint, build) were satisfied.

None of the three deviation rules (bug fix / missing critical functionality / blocking issue) applied — this is an implementation-detail note, not a correctness deviation.

**Total deviations:** 0 auto-fixed under Rules 1-3; 1 clarification noted above.
**Impact on plan:** No scope creep; all success criteria met exactly as specified in the plan's `must_haves`, `verification`, and `success_criteria` sections.

## Issues Encountered
None.

## User Setup Required
None - no external service configuration required.

## Next Phase Readiness
- Landing page Integrations section and FAQ section are shipped and verified via lint + build.
- Manual visual check (optional per plan) not performed by this executor — recommend a quick visual pass at `/` to confirm spacing/alignment on mobile widths before considering this fully done from a design QA standpoint.

---
*Phase: quick-261211-o0n*
*Completed: 2026-12-11*

## Self-Check: PASSED

- FOUND: src/app/page.tsx
- FOUND: .planning/quick/261211-o0n-redesign-landing-integrations-section-an/261211-o0n-SUMMARY.md
- FOUND: e48e2ad (Task 1 commit)
- FOUND: 9e445c4 (Task 2 commit)
