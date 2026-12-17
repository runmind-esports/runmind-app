---
phase: quick-261217-iot
plan: 01
type: execute
wave: 1
depends_on: []
files_modified: [src/shared/config/featureFlags.ts]
autonomous: true
requirements: [QUICK-261217-IOT]

must_haves:
  truths:
    - "Google login/integration UI surfaces that were gated behind GOOGLE_INTEGRATION_ENABLED are visible again to users"
  artifacts:
    - path: "src/shared/config/featureFlags.ts"
      provides: "GOOGLE_INTEGRATION_ENABLED flag set to true"
      contains: "export const GOOGLE_INTEGRATION_ENABLED = true"
  key_links: []
---

<objective>
Reactivate the Google login/integration feature flag in runmid-app by flipping `GOOGLE_INTEGRATION_ENABLED` from `false` back to `true` in `src/shared/config/featureFlags.ts`.

Purpose: This flag was turned off on 2026-12-11 (commits `a3c1e8e`, `956aaf4` — quick task 261211-lc6) to hide Google auth and Google Health integration surfaces. The user now wants it re-enabled.
Output: Single-line flag flip, verified via build/lint, confirming gated UI surfaces are reachable again.
</objective>

<execution_context>
@$HOME/.claude/get-shit-done/workflows/execute-plan.md
@$HOME/.claude/get-shit-done/templates/summary.md
</execution_context>

<context>
@src/shared/config/featureFlags.ts
</context>

<tasks>

<task type="auto">
  <name>Task 1: Flip GOOGLE_INTEGRATION_ENABLED to true</name>
  <files>src/shared/config/featureFlags.ts</files>
  <action>In src/shared/config/featureFlags.ts, change the exported constant `GOOGLE_INTEGRATION_ENABLED` from `false` to `true`. Leave the existing comment above it as-is (it already documents "Flip to true to re-enable"). Do not touch any other feature flags or consumers of this flag -- this is a pure value flip, no new code paths. After the edit, grep the codebase for `GOOGLE_INTEGRATION_ENABLED` usages to confirm no other file hardcodes or shadows this flag, and run the project's build and lint to confirm nothing breaks.</action>
  <verify>
    <automated>grep -n "GOOGLE_INTEGRATION_ENABLED = true" src/shared/config/featureFlags.ts && npm run build && npm run lint</automated>
  </verify>
  <done>src/shared/config/featureFlags.ts exports `GOOGLE_INTEGRATION_ENABLED = true`; `npm run build` and `npm run lint` both pass clean.</done>
</task>

</tasks>

<threat_model>
## Trust Boundaries

| Boundary | Description |
|----------|-------------|
| N/A | Pure configuration flag flip, no new trust boundary introduced; re-exposes previously-shipped, already-reviewed Google OAuth code paths. |

## STRIDE Threat Register

| Threat ID | Category | Component | Disposition | Mitigation Plan |
|-----------|----------|-----------|-------------|-----------------|
| T-261217-01 | N/A | featureFlags.ts | accept | No new attack surface -- flag only toggles visibility of pre-existing, previously-shipped Google OAuth UI/integration code that was already reviewed before the 2026-12-11 flag-off. |
</threat_model>

<verification>
Run `npm run build` and `npm run lint` after the edit; both must pass. Manually confirm Google login button and Google Health integration surfaces render again in the affected pages (login/signup, settings integrations) if a dev server is available.
</verification>

<success_criteria>
- `GOOGLE_INTEGRATION_ENABLED` is `true` in src/shared/config/featureFlags.ts
- `npm run build` passes
- `npm run lint` passes
</success_criteria>

<output>
Create `.planning/quick/261217-iot-reativar-o-login-integra-o-google-no-run/261217-iot-SUMMARY.md` when done
</output>
