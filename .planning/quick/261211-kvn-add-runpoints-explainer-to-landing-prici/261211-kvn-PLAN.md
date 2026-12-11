---
phase: quick
plan: 261211-kvn
type: execute
wave: 1
depends_on: []
files_modified:
  - src/app/page.tsx
  - src/features/runPoints/components/LowRunPointsCard.tsx
autonomous: true
requirements: []
must_haves:
  truths:
    - "A visitor landing on the pricing section sees a plain-language explanation of what RunPoints are before seeing the per-plan feature lists"
    - "A user who has exhausted their daily RunPoints sees a message that says RunPoints, not calorias"
  artifacts:
    - path: "src/app/page.tsx"
      provides: "RunPoints explainer copy in the Pricing section (id=\"plans\")"
      contains: "RunPoints"
    - path: "src/features/runPoints/components/LowRunPointsCard.tsx"
      provides: "Consistent RunPoints copy in the zero-points state"
      contains: "Seus RunPoints"
  key_links:
    - from: "src/app/page.tsx"
      to: "Pricing section JSX (id=\"plans\")"
      via: "new <p> explainer element placed near the section heading, above the PricingCard grid"
      pattern: "RunPoints é seu crédito"
---

<objective>
Fix two small copy issues found during RunPoints review:

1. The landing page pricing section shows "20 RunPoints por dia" / "100 RunPoints por dia" with no explanation of what RunPoints are — confusing for a visitor with no app context.
2. `LowRunPointsCard` renders a leftover "Suas calorias do dia acabaram" string (from an old mana/kcal naming scheme) when `currentPoints === 0`, inconsistent with the "Seus RunPoints estão acabando" copy used in the `currentPoints > 0` branch.

Purpose: Close two copy-consistency bugs surfaced during unrelated RunPoints verification work. No numbers, pricing, or plan structure change — numbers already verified correct against `runmid-api` backend source of truth.

Output: Updated `src/app/page.tsx` pricing section with a RunPoints explainer line; updated `LowRunPointsCard.tsx` with consistent RunPoints copy.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@.planning/STATE.md

<interfaces>
Exact current JSX this plan modifies. Executor should edit directly — no exploration needed.

From src/app/page.tsx (Pricing section, lines 738-813):

    {/* Pricing */}
    <section id="plans" className="py-16 sm:py-20 lg:py-24 bg-white">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-12">
        <div className="text-center mb-8 sm:mb-10">
          <div className="flex items-center gap-2 justify-center mb-3 sm:mb-4">
            <div className="w-5 h-0.5 bg-[#00F048] rounded-full" />
            <span className="text-[10px] sm:text-[11px] font-bold tracking-[0.2em] uppercase text-[#14162E]">Planos</span>
          </div>
          <h2 className="font-display font-bold text-[28px] sm:text-[36px] lg:text-[clamp(32px,4vw,48px)] tracking-tight text-[#14162E] leading-[1.15] sm:leading-[1.1] mb-3">
            Simples, sem surpresas
          </h2>
          <p className="text-[14px] sm:text-base font-light leading-[1.7] sm:leading-[1.75] text-[#6B7088]">
            Comece grátis. Faça upgrade quando quiser mais.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-3 max-w-6xl mx-auto">
          <PricingCard badge="Grátis" name="Iniciante" price="R$ 0" features={[{ text: '20 RunPoints por dia', included: true }, ...]} />
          <PricingCard badge="Mensal" name="Pro" price="R$ 39,90" features={[{ text: '100 RunPoints por dia', included: true }, ...]} />
          <PricingCard badge="Mais popular" name="Pro" price="R$ 29,90" features={[{ text: '100 RunPoints por dia', included: true }, ...]} featured />
          <PricingCard badge="Melhor oferta" name="Pro" price="R$ 19,90" features={[{ text: '100 RunPoints por dia', included: true }, ...]} />
        </div>
      </div>
    </section>

From src/features/runPoints/components/LowRunPointsCard.tsx (lines 33-50):

  return (
    <div className="bg-background-tertiary rounded-2xl border border-border p-5">
      {currentPoints > 0 ? (
        <>
          <p className="font-bold text-foreground text-sm">
            Hora de reabastecer!
          </p>
          <p className="text-foreground-muted text-xs mt-1">
            Seus RunPoints estão acabando.
          </p>
        </>
      ) : (
        <>
          <p className="font-bold text-red-400 text-sm">
            Suas calorias do dia acabaram
          </p>
        </>
      )}
</interfaces>
</context>

<tasks>

<task type="auto">
  <name>Task 1: Add RunPoints explainer to landing pricing section</name>
  <files>src/app/page.tsx</files>
  <action>
    In the Pricing section (id="plans", around lines 738-813), add one new p element explaining what RunPoints are, placed immediately after the existing "Comece grátis. Faça upgrade quando quiser mais." paragraph (line 751, inside the text-center mb-8 sm:mb-10 wrapper div, before the closing div of that wrapper and before the grid sm:grid-cols-2 lg:grid-cols-4 cards div). Use PT-BR copy: "RunPoints é seu crédito diário de interações com a IA — cada pergunta ou treino gerado consome RunPoints, que resetam todo dia." Reuse the same classes as the sibling paragraph (text-[14px] sm:text-base font-light leading-[1.7] sm:leading-[1.75] text-[#6B7088]), optionally adding mt-2 for spacing if it reads cramped against the preceding paragraph. Do not touch the PricingCard features arrays, numbers, prices, or the responsive grid classes below.
  </action>
  <verify>
    <automated>grep -c "RunPoints é seu crédito" src/app/page.tsx | grep -qx 1 && echo OK</automated>
  </verify>
  <done>The Pricing section's text-center header block contains a new paragraph mentioning "RunPoints é seu crédito diário", styled consistently with the adjacent subtitle paragraph, and the four PricingCard entries and grid layout are unchanged.</done>
</task>

<task type="auto">
  <name>Task 2: Fix calorias copy bug in LowRunPointsCard zero-points state</name>
  <files>src/features/runPoints/components/LowRunPointsCard.tsx</files>
  <action>
    In the currentPoints === 0 branch (the else side of the currentPoints > 0 ternary, around lines 44-50), replace the text "Suas calorias do dia acabaram" with "Seus RunPoints do dia acabaram". Keep the same p className="font-bold text-red-400 text-sm" wrapper, the same JSX fragment structure, and do not alter the currentPoints > 0 branch, the getResetLabel helper, or the upgrade button logic.
  </action>
  <verify>
    <automated>grep -c "Suas calorias do dia acabaram" src/features/runPoints/components/LowRunPointsCard.tsx | grep -qx 0 && grep -c "Seus RunPoints do dia acabaram" src/features/runPoints/components/LowRunPointsCard.tsx | grep -qx 1 && echo OK</automated>
  </verify>
  <done>LowRunPointsCard's zero-points branch renders "Seus RunPoints do dia acabaram" in place of the old calorias string; the currentPoints > 0 branch, getResetLabel, and the upgrade button are unchanged.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| None | Both changes are static, hardcoded PT-BR copy strings in client components. No new input handling, no new trust boundary crossed. |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|------------------|
| T-quick-01 | Information Disclosure | src/app/page.tsx | accept | Static marketing copy, no user data or secrets involved |
| T-quick-02 | Tampering | src/features/runPoints/components/LowRunPointsCard.tsx | accept | Static UI string change only, no logic or data flow altered |
</threat_model>

<verification>
Run `npm run lint` and `npm run build` after both tasks to confirm no TypeScript/ESLint errors were introduced. Manually confirm in a browser (dev server) that the Pricing section renders the new explainer paragraph without breaking the responsive grid, and that triggering the zero-points state of LowRunPointsCard (or reading the diff) shows the corrected RunPoints copy.
</verification>

<success_criteria>
- src/app/page.tsx Pricing section contains the RunPoints explainer paragraph, styled consistently with existing copy, grid and PricingCard props unchanged.
- src/features/runPoints/components/LowRunPointsCard.tsx no longer contains "Suas calorias do dia acabaram"; the zero-points branch now reads "Seus RunPoints do dia acabaram".
- `npm run lint` and `npm run build` pass with no new errors.
</success_criteria>

<output>
Create `.planning/quick/261211-kvn-add-runpoints-explainer-to-landing-prici/261211-kvn-SUMMARY.md` when done
</output>
