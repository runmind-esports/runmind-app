# Phase 21: WhatsApp device settings & re-link OTP flow - Context

**Gathered:** 2026-12-14
**Status:** Ready for planning

<domain>
## Phase Boundary

Settings needs a WhatsApp "device" management card: shows the linked phone (or "not linked"), an unlink action gated by password re-authentication, and a re-link flow (phone input → OTP code input → verified) that doesn't require the `wa.me` QR CTA from Phase 19. All calls go through **runmid-api**'s new proxy endpoints (Phase 6 there), not chat-agent directly.

</domain>

<decisions>
## Implementation Decisions

### Security architecture (locked with product owner, cross-repo — same decisions as runmid-api Phase 6 / chat-agent Phase 16)
- **D-21-1:** Unlink requires a password confirmation modal before the API call fires — this is the ONLY place in this repo a password re-entry flow exists; no existing component to reuse directly, build new.
- **D-21-2:** Re-link is phone-first then OTP: user types phone number → "Enviar código" → 6-digit code input → "Verificar" → on success, device shows as linked.
- **D-21-3:** Only one device can be active — if a user tries to re-link while already linked, the UI must guide them to unlink first (runmid-api/chat-agent return 409 `DEVICE_ALREADY_LINKED`; show that as an inline message, not a silent failure).

### Where this lives (new finding this session vs. Phase 19's locked scope)
- **D-21-4:** Phase 19 (`whatsapp-cta` feature) explicitly locked "Settings unlink → OUT of scope" (D-F5/D-F16). This phase reopens that scope deliberately — it's a new feature module, not an edit to `src/features/whatsapp-cta/` (that module stays exactly as shipped: QR/wa.me CTA for first-time linking). New feature module: `src/features/whatsapp-device/`.
- **D-21-5:** Settings page (`src/app/settings/page.tsx`) gets a new section/card alongside the existing `IntegrationsSection` — same visual language (card, status badge, pill buttons) but NOT literally reusing `IntegrationCard` (that component's connect/disconnect binary doesn't fit the 3-state device flow: not-linked / linked / mid-OTP-verification). Build a dedicated component, matching IntegrationCard's visual style (rounded-2xl card, status pill, full-width pill buttons) by eye, not by prop-compatible reuse.
- **D-21-6:** Onboarding: only surface device status if the user arrived via WhatsApp and has no device linked yet — reuse the existing `PlanilhaScreen` WhatsApp CTA slot (Phase 19) as-is; this phase does NOT add a new onboarding step, it only makes the Settings card available post-onboarding. (Scope guard: a dedicated onboarding gate is a bigger product decision — deferred, see below.)

### API contract (depends on runmid-api Phase 6, which may not have shipped PLAN.md yet when this is planned)
- **D-21-7:** New service module `src/features/whatsapp-device/services/whatsappDeviceApi.ts` using `runmidApiClient` (same client as Strava/activities, NOT `chatApiClient`):
  - `GET /api/v1/whatsapp/device` → `{phone, linkedAt} | 404`
  - `POST /api/v1/whatsapp/device/send-otp` body `{phone}` → `200 | 429 RATE_LIMITED | 409 DEVICE_ALREADY_LINKED`
  - `POST /api/v1/whatsapp/device/verify-otp` body `{phone, code}` → `200 {phone, linkedAt} | 401 INVALID_CODE`
  - `DELETE /api/v1/whatsapp/device` body `{password}` → `200 | 401 WRONG_PASSWORD`
- **D-21-8:** These exact paths/shapes come from runmid-api's `06-CONTEXT.md` (sibling repo) — if runmid-api Phase 6 plans change the exact path/payload naming, this repo's service layer must match whatever actually shipped there, not blindly follow this doc. Treat D-21-7 as "best known contract as of this writing," verify against runmid-api's actual `*-PLAN.md`/handler code before/during implementation here.

### UI/UX specifics
- **D-21-9:** Loading/error states follow the same pattern as `whatsapp-cta`'s `useWhatsAppInitToken` hook (TanStack Query, `retry:false`, typed `errorCode` switch) — reuse that pattern, not that hook.
- **D-21-10:** All user-facing text in pt-BR (primary), matching existing i18n per-feature `i18n/translations.ts` convention (see `src/features/whatsapp-cta/i18n/translations.ts` and `src/features/onboarding/i18n/translations.ts` for the exact shape: `translations.ptBR` + `translations.en` + `getTranslations()` helper).
- **D-21-11:** Password modal does NOT need a generic reusable "ConfirmPassword" component elsewhere in the app yet — build it scoped to this feature (`src/features/whatsapp-device/components/`), not in `src/components/ui/` (no evidence another flow needs it yet; avoid premature abstraction).

### Claude's Discretion
- Exact hook name/shape in `src/features/whatsapp-device/hooks/` (mirroring `useStrava`/`useWhatsAppInitToken`'s state-machine style: `isLinked`, `isLoadingStatus`, `sendOtp`, `verifyOtp`, `unlink`, `isSendingOtp`, `isVerifying`, `isUnlinking`).
- Exact OTP input UX (6 separate boxes vs. single text input) — pick whichever is fastest to implement correctly with the existing `Textarea`/`Button` primitives in `src/components/ui/`, a single masked text input is acceptable, no need for a bespoke multi-box OTP component.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### This repo — patterns to mirror
- `src/features/settings/components/IntegrationCard.tsx` + `IntegrationsSection.tsx` — visual language (card, status pill, pill buttons) for the new device card
- `src/features/strava/hooks/useStrava.ts` — connect/disconnect hook shape to mirror (adapted for the 3-state device flow)
- `src/features/whatsapp-cta/` (whole module, Phase 19) — sibling feature, DO NOT MODIFY; use as the closest analog for: service layer calling `runmidApiClient`, TanStack Query hook conventions (`retry:false`, typed errorCode), i18n per-feature translations file shape, loading/error UI patterns
- `src/features/onboarding/components/PlanilhaScreen.tsx` lines 82-86 — existing WhatsApp CTA slot in onboarding (D-21-6 says don't touch this, just confirms where the existing hook-in exists)
- `src/shared/lib/apiClient.ts` — `runmidApiClient` (the client this new service module must use, NOT `chatApiClient`)
- `src/app/settings/page.tsx` — where the new section mounts, alongside existing `<IntegrationsSection />`

### Sibling repos — API contract source of truth
- `~/Documents/runmid/runmid-api/.planning/phases/06-whatsapp-device-binding-proxy-expose-user-jwt-protected-endp/06-CONTEXT.md` — exact proxy endpoints this repo calls (D-P6-8..D-P6-11)
- `~/Documents/runmid/runmid-api/.planning/phases/06-whatsapp-device-binding-proxy-expose-user-jwt-protected-endp/*-PLAN.md` (read if it exists by planning time — more authoritative than CONTEXT.md for exact payload field names)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `runmidApiClient` (auto JWT injection, token refresh) — no new auth wiring needed
- TanStack Query (`@tanstack/react-query`) already set up via `QueryProvider`
- `src/components/ui/button.tsx`, `textarea.tsx` — primitives for the OTP input + modal

### Established Patterns
- Feature module barrel exports (`index.ts` with Components/Hooks/Services/Types sections)
- Per-feature i18n translations file (not a global i18n system)
- Optimistic UI + typed error banners with 5s auto-dismiss (seen in chat input) — not required here, but acceptable style reference for transient errors

### Integration Points
- `src/app/settings/page.tsx` — mount point for the new section
- No onboarding flow changes (D-21-6) — integration point is Settings only this phase

</code_context>

<specifics>
## Specific Ideas

No specific visual mockup — "match the existing IntegrationCard family's look" is the explicit direction (D-21-5).

</specifics>

<deferred>
## Deferred Ideas

- A dedicated onboarding step that blocks/prompts device registration during first-time WhatsApp signup (the original idea that kicked off this whole cross-repo feature) — the product owner's original ask included "no fluxo do onboarding deve pedir para registrar o device." This phase deliberately scopes that OUT: Phase 19's existing CTA slot in `PlanilhaScreen` is the only onboarding touchpoint for now. A dedicated onboarding gate/step is its own future phase once the Settings + OTP machinery (this phase) and backend (runmid-api Phase 6, chat-agent Phase 16) are live and proven.

### Reviewed Todos (not folded)
None — discussion stayed within phase scope.

</deferred>

---

*Phase: 21-whatsapp-device-settings-re-link-otp-flow-in-runmid-app-add-*
*Context gathered: 2026-12-14*
