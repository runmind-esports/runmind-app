# Phase 22: Email OTP replaces OAuth re-login for WhatsApp device unlink - Context

**Gathered:** 2026-12-16
**Status:** Ready for planning

<domain>
## Phase Boundary

The WhatsApp device **unlink** flow (`src/features/whatsapp-device`, shipped in Phase 21, then
redesigned in `.planning/fixes/whatsapp-unlink-reauth-redesign.md`) currently gates unlink behind
a JWT freshness check: if the token wasn't minted by a real interactive OAuth login in the last 5
minutes, the backend returns `401 REAUTH_REQUIRED` and the frontend's `UnlinkConfirmModal` sends
the user through a full Google or Strava OAuth redirect to mint a fresh token, then auto-retries
the unlink.

This phase replaces that OAuth-redirect reauth step with an **email OTP sent via ZeptoMail**:
when `REAUTH_REQUIRED` fires, the backend sends a 6-digit code to the user's registered email;
entering the correct code unlinks the device directly (verify + unlink combined in one backend
call), with no OAuth redirect required.

**Explicitly NOT in scope:**
- The device **linking** flow (wa.me/QR, Phase 19's `whatsapp-cta` module) — untouched.
- Any other action in the app gaining an email-reauth gate — this phase only touches the
  WhatsApp-unlink reauth step.
- A general "verify your email" / email-ownership feature — this is a single-purpose
  reauthentication code, not a stored/validated email address feature.

</domain>

<decisions>
## Implementation Decisions

### Core mechanism
- **D-22-1:** Email OTP **replaces** the OAuth re-login step entirely (not an additional option
  alongside Google/Strava) for users who have a valid email on file. Confirmed explicitly by the
  user: "Sim, exatamente isso."
- **D-22-2:** Verify-and-unlink are **combined in one backend call** — entering a valid code
  unlinks the device directly. No separate "verify identity" step that then requires a second
  unlink call. This is simpler and has fewer round-trips than the current OAuth pattern (which
  requires a full redirect + retry_unlink query-param dance).
- **D-22-3:** Code is sent **automatically** the moment the modal enters the reauth step (on
  `REAUTH_REQUIRED`) — no explicit "Enviar código" button before the input appears. Matches
  common OTP-by-email UX conventions.
- **D-22-4:** Code format: **6 digits, valid for 10 minutes, resend cooldown of 60 seconds**
  (standard OTP convention — user had no stronger preference, picked the suggested default).

### Fallback behavior
- **D-22-5:** If the user has **no valid email on file** (e.g. accounts that signed up via Strava
  only — RunMind has no password auth, OAuth-only, and Strava accounts may lack a real email on
  file), the modal falls back to showing the **existing Google/Strava
  OAuth buttons** as the only path — this is a data-availability fallback, not a feature choice.
  **Research needed:** confirm during planning whether cara-cracha's user record can actually
  lack an email even for Strava-only signups, or whether email is always guaranteed — this
  changes whether the fallback path is a real/common case or a rare edge case.
- **D-22-6:** If sending the email **fails** (ZeptoMail outage, network error, etc. — not a
  missing-email case), show a **generic error message with a "tentar novamente" button**. Do NOT
  fall back to OAuth in this case — the user picked the simpler option, treating this as rare
  enough not to warrant a second fallback path.

### Backend/API shape (for the researcher/planner to verify against actual runmid-api code)
- **D-22-7:** This needs **new runmid-api endpoints** distinct from the dormant
  `send-otp`/`verify-otp` pair mentioned in `whatsappDeviceApi.ts`'s comments (those were for
  phone/WhatsApp-based *linking* OTP, abandoned per `device-link-uses-wame-flow.md` — different
  purpose, different channel, do not reuse/repurpose that dormant code path). Suggested shape
  (planner/researcher to confirm exact naming against runmid-api conventions):
  - `POST /api/v1/whatsapp/device/unlink/send-code` — triggers ZeptoMail send, no request body
    needed (email comes from the authenticated user's record)
  - `POST /api/v1/whatsapp/device/unlink/verify-code` — body `{code}` → on success, unlinks
    directly and returns the same success shape as the current `DELETE /api/v1/whatsapp/device`
- **D-22-8:** ZeptoMail env var convention to follow (matches the pattern already used in the
  user's other project, Proza — `ZEPTOMAIL_ENABLED`, `ZEPTOMAIL_API_KEY`,
  `ZEPTOMAIL_VERIFICATION_TEMPLATE_KEY`, `ZEPTOMAIL_FROM_EMAIL`, `ZEPTOMAIL_FROM_NAME`). The API
  key is already saved in runmid-api's `.env` by the user (not visible to this session — do not
  attempt to read or print it). A new template key will likely be needed for this specific OTP
  email (distinct from Proza's verification/password-reset templates).

### UI specifics
- **D-22-9:** `UnlinkConfirmModal.tsx`'s step 2 (`needsReauth` branch) is redesigned: replace the
  "Continuar com Google" / "Continuar com Strava" buttons with a 6-digit code input + submit +
  "Reenviar código" (disabled during the 60s cooldown). Keep the Google/Strava buttons only for
  the no-email-on-file fallback case (D-22-5) — same visual slot, different trigger condition.
- **D-22-10:** All copy in pt-BR per existing i18n convention
  (`src/features/whatsapp-device/i18n/translations.ts`).

### Claude's Discretion
- Exact new i18n keys/copy for the code-input step (title, description, placeholder, resend
  label, generic-send-failure error, invalid-code error).
- Exact TanStack Query mutation/hook shape for `useWhatsAppDevice`'s new send-code/verify-code
  calls — mirror the existing `unlinkMutation`/`extractErrorCode` pattern already in the hook.
- Whether the OTP input is 6 separate boxes or a single masked text input (same discretion note
  carried from Phase 21 — pick whichever is fastest to implement correctly with existing
  primitives).

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### This repo — current state to modify
- `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx` — the component whose step-2
  branch (`needsReauth`) gets redesigned
- `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts` — current `reauthWithGoogle`/
  `reauthWithStrava`/`cancelUnlink` pattern to extend with send-code/verify-code mutations
- `src/features/whatsapp-device/services/whatsappDeviceApi.ts` — current service layer (`getDevice`,
  `unlink`) to extend with the two new endpoints
- `src/features/whatsapp-device/types/whatsapp-device.types.ts` — `WhatsAppDeviceErrorCode` union
  (currently just `'REAUTH_REQUIRED' | null`) needs new error codes for invalid/expired code,
  send-failure
- `src/features/whatsapp-device/i18n/translations.ts` — add new keys for the code-input step

### This repo — fix history that explains current architecture (read before touching the reauth flow)
- `.planning/fixes/whatsapp-unlink-reauth-redesign.md` — full rationale for the current
  OAuth-based reauth design this phase is replacing; explains why password-based reauth was
  abandoned, why `login_at` JWT claim exists, why no provider auto-selection happens
- `.planning/fixes/device-link-uses-wame-flow.md` — explains why the dormant `send-otp`/
  `verify-otp` endpoints exist but are unused (phone/WhatsApp OTP linking, abandoned) — do NOT
  confuse with or repurpose this phase's new email endpoints

### Sibling repo — backend contract source of truth
- `~/Documents/runmid/runmid-api/.planning/fixes/whatsapp-unlink-reauth-redesign.md` — the
  authoritative backend design doc for the CURRENT `REAUTH_REQUIRED`/`login_at` mechanism this
  phase changes. Explains `internal/whatsappdevice/adapters/handler.go`'s `UnlinkDevice` gate,
  `pkg/auth/jwt_claims.go`'s `LoginAt` claim — the planner needs to know this backend code to
  design where the new email-OTP gate replaces/wraps it.
- `~/Documents/runmid/runmid-api/.planning/phases/06-whatsapp-device-binding-proxy-expose-user-jwt-protected-endp/`
  — original device-binding phase, for the existing endpoint/handler conventions to mirror for
  the two new endpoints
- ZeptoMail env var pattern reference (user's other project, not a runmid repo — for convention
  only, not code to copy): `~/Documents/proza-platform/infra/terraform/shared.tf` (lines 18-24)
  and `~/Documents/proza-platform/proza-backend/.deploy-staging.sh` (lines 128-134) — show the
  env var names (`ZEPTOMAIL_ENABLED`, `ZEPTOMAIL_API_KEY`, `ZEPTOMAIL_VERIFICATION_TEMPLATE_KEY`,
  `ZEPTOMAIL_FROM_EMAIL`, `ZEPTOMAIL_FROM_NAME`) but no working send implementation was found in
  that codebase to copy — the planner/researcher should look up ZeptoMail's actual API docs
  (send-email HTTP endpoint, auth header shape) directly, not assume Proza has reference code.

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `useWhatsAppDevice`'s `extractErrorCode` pattern (narrows `AxiosError.response.data.code`
  against known string literals) — extend, don't replace
- `WHATSAPP_PENDING_UNLINK_KEY` sessionStorage pattern — NOT needed for the new email flow (no
  redirect round-trip), but shows the precedent for how this feature handles async state across
  the existing reauth path
- `runmidApiClient` (JWT auto-injection, token refresh) — the new endpoints use this client, same
  as every other whatsapp-device call

### Established Patterns
- Two-step modal pattern in `UnlinkConfirmModal.tsx` (plain confirm → reauth-needed) — the reauth
  step's internals change, the two-step shell does not
- TanStack Query mutation + typed errorCode extraction (see `unlinkMutation` in
  `useWhatsAppDevice.ts`) — same pattern for the new send-code/verify-code mutations
- Per-feature i18n file (`translations.ptBR`/`translations.en` + `getTranslations()`) — add keys
  here, not a new file

### Integration Points
- `UnlinkConfirmModal.tsx`'s `needsReauth` conditional branch — where the new UI replaces the old
- `useWhatsAppDevice.ts` — where new mutations/state (sendCode, verifyCode, code input value,
  resend cooldown timer) get added
- runmid-api's `internal/whatsappdevice/adapters/handler.go` — where the new endpoints' handlers
  get added, likely in the same package as `UnlinkDevice`

</code_context>

<specifics>
## Specific Ideas

No specific visual mockup for the code-input UI — follow the existing modal's visual language
(same card, same button/pill styles) per D-22-9. ZeptoMail is a hard requirement (user already
set up the account/API key) — not open to an alternative email provider.

</specifics>

<deferred>
## Deferred Ideas

- A general "verify my email" settings feature (letting users see/update/confirm their email
  address) — out of scope; this phase only uses whatever email is already on file for one-off
  reauth codes.
- Extending email-reauth to gate other sensitive actions beyond WhatsApp unlink — no other action
  in the app currently requires reauth, so there's nothing else to extend to yet; future phase if
  that need arises.

### Reviewed Todos (not folded)
None — no pending todos matched this phase (`todo.match-phase 22` returned 0 matches).

</deferred>

---

*Phase: 22-email-otp-replaces-whatsapp-otp-for-device-re-link-via-zepto*
*Context gathered: 2026-12-16*
