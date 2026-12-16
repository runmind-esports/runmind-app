# Phase 22: Email OTP replaces OAuth re-login for WhatsApp device unlink - Research

**Researched:** 2026-12-16
**Domain:** Frontend React/TypeScript feature-module extension (runmid-app only); cross-repo contract design against an unshipped runmid-api backend
**Confidence:** HIGH (existing code, all read directly) / MEDIUM-LOW (new cross-repo contract fields, since runmid-api hasn't shipped them yet)

## Summary

This phase replaces `UnlinkConfirmModal.tsx`'s step-2 OAuth-redirect branch with a 6-digit
email-code input, while **keeping the OAuth buttons alive in the same visual slot** as a
fallback for users with no email on file. All the scaffolding needed already exists in
`src/features/whatsapp-device/` from Phase 21 and the two post-21 fixes
(`whatsapp-unlink-reauth-redesign.md`, `device-link-uses-wame-flow.md`) — this is an additive,
pattern-matching change, not a rebuild. The two new backend endpoints
(`POST /api/v1/whatsapp/device/unlink/send-code`, `POST /api/v1/whatsapp/device/unlink/verify-code`)
do not exist yet on runmid-api; this repo's plan must build against a well-specified contract
(mirroring how Phase 19/21 planned against then-unshipped runmid-api endpoints) and ship
independently, with real E2E testing deferred until the sibling repo's own phase lands.

**The single most important finding of this research is NOT about this repo's code — it's
about data.** I read runmid-api's actual Strava-login code
(`internal/strava/usecases/exchange_token.go`, `Execute`) and confirmed that **new users
created via Strava OAuth login never get an `Email` field populated at all** (only
`AthleteID`/`Username`/`FirstName`/`LastName`/`Profile`/`City`/`State`/`Country` are set —
`Email` is left as the Go zero value, `""`). Google login (`googlehealth` `ExecuteLogin`) DOES
set `Email` from the Google profile directly. Since `GOOGLE_INTEGRATION_ENABLED = false`
app-wide in this repo today (`src/shared/config/featureFlags.ts`), **essentially every current
production user signed up via Strava-only and therefore has no email on file.** This means
D-22-5's "no valid email on file" fallback is **not a rare edge case — it is the default,
majority-case path for this product's actual current user base**, until/unless Google login is
re-enabled. The planner must treat the OAuth-fallback UI as a first-class, heavily-exercised
path, not a dead-code safety net.

**Primary recommendation:** Extend the existing `useWhatsAppDevice` hook with two new
`useMutation` calls (`sendCodeMutation`, `verifyCodeMutation`) following the exact
`unlinkMutation` pattern already in the file; extend `extractErrorCode` to also extract a new
`has_email: boolean` field from the `REAUTH_REQUIRED` 401 body (this field does not exist in
today's contract and must be added by the runmid-api phase — flag it explicitly as a
cross-repo coordination item); reuse the already-deleted-but-git-recoverable single
masked-text-input pattern from commit `8b110d2`'s original `WhatsAppDeviceCard.tsx` for the
code field (not 6 separate boxes); keep `UnlinkConfirmModal`'s OAuth-buttons branch completely
intact, gated by `!hasEmailOnFile` instead of unconditionally on `REAUTH_REQUIRED`.

## Architectural Responsibility Map

| Capability | Primary Tier | Secondary Tier | Rationale |
|------------|-------------|----------------|-----------|
| Generate + send 6-digit email code via ZeptoMail | API/Backend (runmid-api, separate phase) | — | Requires ZeptoMail API key (server secret), never exposed to browser |
| Combined verify-code + unlink | API/Backend (runmid-api, separate phase) | — | Per D-22-2, single atomic server-side operation |
| `has_email` detection on the authenticated user record | API/Backend (runmid-api, separate phase) | — | Only the backend has the user's `Email` field; frontend has no visibility into it |
| Code input UI, submit, resend-cooldown timer | Browser/Client (this repo) | — | Pure client-side form state, matches existing modal pattern |
| Decide code-UI vs. OAuth-fallback UI | Browser/Client (this repo) | API/Backend (supplies the `has_email` flag) | Client renders based on a flag it cannot compute itself |
| OAuth redirect fallback (Google/Strava) | Browser/Client (this repo, already built) | API/Backend (mints `login_at`-bearing JWT) | Unchanged from the current shipped mechanism — reused as-is |
| Error-code → UI-message mapping | Browser/Client (this repo) | — | `i18n/translations.ts` + `WhatsAppDeviceErrorCode` union |

## User Constraints (from CONTEXT.md)

### Locked Decisions
- **D-22-1:** Email OTP **replaces** the OAuth re-login step entirely (not an additional option) for users who have a valid email on file.
- **D-22-2:** Verify-and-unlink are **combined in one backend call**. No separate verify-then-unlink round trip.
- **D-22-3:** Code is sent **automatically** the moment the modal enters the reauth step — no explicit "Enviar código" button before the input appears.
- **D-22-4:** Code format: **6 digits, valid for 10 minutes, resend cooldown of 60 seconds**.
- **D-22-5:** If the user has **no valid email on file**, fall back to the existing Google/Strava OAuth buttons as the only path. Research confirmed this is a real, common case, not a rare edge case — see Summary.
- **D-22-6:** If sending the email **fails** (not a missing-email case), show a generic error + "tentar novamente" button. Do NOT fall back to OAuth in this case.
- **D-22-7:** New runmid-api endpoints, distinct from the dormant `send-otp`/`verify-otp` phone-OTP pair. Suggested shape: `POST /api/v1/whatsapp/device/unlink/send-code` (no body) and `POST /api/v1/whatsapp/device/unlink/verify-code` (`{code}` → unlinks directly).
- **D-22-8:** ZeptoMail env var convention: `ZEPTOMAIL_ENABLED`, `ZEPTOMAIL_API_KEY`, `ZEPTOMAIL_VERIFICATION_TEMPLATE_KEY`, `ZEPTOMAIL_FROM_EMAIL`, `ZEPTOMAIL_FROM_NAME` (backend-only, not relevant to this repo's plan).
- **D-22-9:** `UnlinkConfirmModal.tsx`'s step 2 is redesigned: code input + submit + "Reenviar código" (disabled during 60s cooldown) replaces the OAuth buttons as the primary path; OAuth buttons kept in the **same visual slot** for the no-email fallback.
- **D-22-10:** All copy in pt-BR per existing `i18n/translations.ts` convention.

### Claude's Discretion
- Exact new i18n keys/copy for the code-input step.
- Exact TanStack Query mutation/hook shape for the new send-code/verify-code calls — mirror `unlinkMutation`/`extractErrorCode`.
- Whether the OTP input is 6 separate boxes or a single masked text input — pick whichever is fastest to implement correctly with existing primitives. **Research recommends: single masked text input** (see Code Examples — this exact pattern already existed in this codebase before Phase 21's pivot and was deleted, not because it was wrong, but because the OTP channel it served was abandoned).

### Deferred Ideas (OUT OF SCOPE)
- A general "verify my email" settings feature (view/update/confirm email address).
- Extending email-reauth to gate other sensitive actions beyond WhatsApp unlink.

## Standard Stack

No new runtime dependencies are needed for this phase. This is a pure extension of existing
patterns in `src/features/whatsapp-device/` using libraries already in `package.json`
(`@tanstack/react-query`, `axios`, `lucide-react`, `class-variance-authority`). The 6-digit code
input is a plain styled `<input>` (see Code Examples), not a dedicated OTP-input library —
confirmed no such library (`input-otp`, etc.) is already installed
(`grep -i "input-otp\|countdown\|otp" package.json` → no matches), and introducing one for a
single text field would be unjustified complexity.

**Installation:** None required.

## Package Legitimacy Audit

Not applicable — this phase installs zero new npm packages. Skip the Package Legitimacy Gate
entirely; nothing to run `slopcheck`/`npm view` against.

## Architecture Patterns

### System Architecture Diagram

```
User clicks "Desvincular" in Settings
        │
        ▼
UnlinkConfirmModal step 1 (plain confirm)
        │  onConfirm → unlink()
        ▼
useWhatsAppDevice.unlinkMutation
        │  DELETE /api/v1/whatsapp/device
        ▼
   ┌────┴─────────────────────────────┐
   │ 200 OK                           │ 401 REAUTH_REQUIRED { has_email }
   ▼                                  ▼
Modal closes, device unlinked    has_email === true?
                                       │
                         ┌─────────────┴─────────────┐
                         ▼ yes                        ▼ no (or omitted)
              Auto-fire sendCodeMutation      Show OAuth buttons (existing,
              POST .../unlink/send-code       unchanged) → reauthWithGoogle/
                         │                      reauthWithStrava → full OAuth
              ┌──────────┴──────────┐           redirect → callback sets
              ▼ 200 OK               ▼ error     ?retry_unlink=1 → card
     Show code-input UI      Show generic error  auto-retries unlink() with
     (6-digit, 10min TTL,    + "tentar novamente" fresh login_at JWT
      60s resend cooldown)   (NOT OAuth fallback,
              │              per D-22-6)
              ▼
     User submits code
              │
              ▼
     verifyCodeMutation
     POST .../unlink/verify-code { code }
              │
     ┌────────┴────────┐
     ▼ 200 OK            ▼ error (INVALID_CODE / expired)
  Device unlinked,    Show inline error, allow retry/resend
  modal closes        (modal stays on code-input step)
```

### Recommended Project Structure

No new files/folders — every change lands inside the existing feature module:

```
src/features/whatsapp-device/
├── components/
│   ├── UnlinkConfirmModal.tsx     # step-2 branch redesigned (code input + fallback OAuth)
│   └── WhatsAppDeviceCard.tsx     # owns the auto-send-on-reauth effect (mirrors existing
│                                  #   wasUnlinkingRef/hasTriggeredRetryRef guard pattern)
├── hooks/
│   └── useWhatsAppDevice.ts       # + sendCodeMutation, verifyCodeMutation, extractHasEmail
├── services/
│   └── whatsappDeviceApi.ts       # + sendUnlinkCode(), verifyUnlinkCode(code)
├── types/
│   └── whatsapp-device.types.ts   # WhatsAppDeviceErrorCode gains new members
└── i18n/
    └── translations.ts            # + code-input step keys (ptBR + en)
```

### Pattern 1: TanStack Query mutation + typed error extraction (existing, extend don't replace)

**What:** Every whatsapp-device API call is wrapped in a `useMutation`, with a shared
`extractErrorCode` helper narrowing the Axios error body to a known string literal union.
**When to use:** For both new endpoints.
**Example (existing code to extend, from `useWhatsAppDevice.ts`):**
```typescript
// Source: src/features/whatsapp-device/hooks/useWhatsAppDevice.ts (lines 42-50, 78-87)
function extractErrorCode(error: unknown): WhatsAppDeviceErrorCode {
  if (!(error instanceof AxiosError)) return null
  const data = error.response?.data as ErrorBodyShape | undefined
  const code = data?.code
  if (code === 'REAUTH_REQUIRED') {
    return code
  }
  return null
}

const unlinkMutation = useMutation({
  mutationFn: () => whatsappDeviceApi.unlink(),
  onSuccess: () => {
    queryClient.setQueryData(whatsappDeviceKeys.status, null)
  },
})
```
**Extension for this phase:**
```typescript
// Widen the body shape to also carry has_email on the REAUTH_REQUIRED response
interface ErrorBodyShape {
  code?: unknown
  has_email?: unknown
}

function extractErrorCode(error: unknown): WhatsAppDeviceErrorCode {
  if (!(error instanceof AxiosError)) return null
  const data = error.response?.data as ErrorBodyShape | undefined
  const code = data?.code
  if (
    code === 'REAUTH_REQUIRED' ||
    code === 'INVALID_CODE' ||
    code === 'EMAIL_SEND_FAILED'
  ) {
    return code
  }
  return null
}

// Only meaningful when errorCode === 'REAUTH_REQUIRED'. Defaults to true
// (attempt the email-code path) unless the backend explicitly says false --
// per D-22-6, a send FAILURE must never silently fall back to OAuth; only
// an explicit has_email:false does.
function extractHasEmail(error: unknown): boolean {
  if (!(error instanceof AxiosError)) return true
  const data = error.response?.data as ErrorBodyShape | undefined
  return data?.has_email !== false
}

const sendCodeMutation = useMutation({
  mutationFn: () => whatsappDeviceApi.sendUnlinkCode(),
})

const verifyCodeMutation = useMutation({
  mutationFn: (code: string) => whatsappDeviceApi.verifyUnlinkCode(code),
  onSuccess: () => {
    queryClient.setQueryData(whatsappDeviceKeys.status, null)
  },
})
```

### Pattern 2: Auto-trigger-on-state-transition via guarded ref (existing precedent)

**What:** `WhatsAppDeviceCard.tsx` already has two effects that fire exactly once per mount
using a `useRef` guard (`wasUnlinkingRef` for modal auto-close, `hasTriggeredRetryRef` for the
OAuth-retry-unlink flow). D-22-3's "send code automatically on entering reauth step" needs the
same shape — a third guarded effect, not a new pattern.
**Example (existing code to mirror, from `WhatsAppDeviceCard.tsx` lines 47-58):**
```typescript
// Source: src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx
const hasTriggeredRetryRef = useRef(false)
useEffect(() => {
  if (hasTriggeredRetryRef.current) return
  if (searchParams.get('retry_unlink') !== '1') return
  if (isLoadingStatus) return
  if (!isLinked) return

  hasTriggeredRetryRef.current = true
  setIsUnlinkModalOpen(true)
  unlink()
  router.replace('/settings', { scroll: false })
}, [searchParams, isLoadingStatus, isLinked, unlink, router])
```
**New effect to add (shape, not literal code):** watch `unlinkErrorCode === 'REAUTH_REQUIRED' && hasEmailOnFile`, guard with a ref (reset in `cancelUnlink`), call `sendCodeMutation.mutate()` exactly once per reauth-step entry.

### Pattern 3: Single masked text input for a 6-digit code (recovered from this codebase's own git history)

**What:** Before Phase 21's wa.me pivot, this exact codebase already built a 6-digit code
input as a single `<input inputMode="numeric" maxLength={6} pattern="[0-9]*">` — not 6 separate
boxes. It was deleted only because the OTP *channel* (WhatsApp phone OTP) was abandoned, not
because the input pattern was wrong.
**Example (from git history, commit `8b110d2`, now deleted — safe to resurrect this shape):**
```typescript
// Source: git show 8b110d2:src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx
<input
  type="text"
  inputMode="numeric"
  maxLength={6}
  pattern="[0-9]*"
  value={code}
  onChange={(e) => setCode(e.target.value)}
  placeholder={t.codeInputPlaceholder}
  className="w-full px-4 py-2.5 rounded-xl bg-background text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-accent placeholder:text-foreground-muted mb-3"
/>
```

### Pattern 4: Resend cooldown timer (no existing primitive in this codebase — build minimal)

**What:** Repo-wide search (`grep -rn "cooldown\|countdown\|setInterval" src/`) found no
existing countdown/cooldown hook — only an unrelated `setInterval` in `useTypingEffect.ts`
(chat typing animation) and unrelated `cooldown` string literals in the `training` feature's
workout-type union. No countdown library is installed. Build the simplest correct 60s timer
inline in the component with `useState` + `useEffect` + `setInterval`, following this
codebase's existing preference for hand-rolled `useState`/`useCallback` state machines over
pulling in a library for small, self-contained UI behavior (see `useChat.ts`,
`useTypingEffect.ts`).
**Example:**
```typescript
const [cooldown, setCooldown] = useState(0)

useEffect(() => {
  if (cooldown <= 0) return
  const interval = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000)
  return () => clearInterval(interval)
}, [cooldown])

// On successful send/resend: setCooldown(60)
// Button: disabled={cooldown > 0}, label: cooldown > 0 ? `${t.resendCooldownPrefix}${cooldown}s` : t.resendCodeButton
```

### Anti-Patterns to Avoid
- **Deleting the OAuth-fallback branch or the `retry_unlink`/`WHATSAPP_PENDING_UNLINK_KEY`
  plumbing:** these are NOT dead code to remove — per the Summary's data finding, the OAuth
  fallback is the majority-case path today (Strava-only signups have no email). Removing it
  would break unlink for most current users.
- **Guessing the backend's exact error-code strings instead of coordinating:** this repo already
  got bitten once by this (`21-01` used draft names `INVALID_CODE`/`WRONG_PASSWORD`, later had to
  be renamed to match runmid-api's actually-shipped `INVALID_OTP`/`INVALID_PASSWORD` — see
  `STATE.md`'s Phase 21 decisions log). Treat every error-code string in this research's
  contract section as a **draft naming proposal**, not a locked value — verify against
  runmid-api's actual shipped code before/during this phase's execution, same as Phase 21 had
  to do retroactively.
- **Auto-falling-back to OAuth on a send/verify failure:** D-22-6 is explicit — only a true
  "no email on file" case shows OAuth. A ZeptoMail outage or wrong-code entry must stay on the
  code-input step with a retry affordance, never silently switch UI modes.

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| 6-digit code input validation/masking | A dedicated OTP-input component/library | Plain `<input inputMode="numeric" maxLength={6} pattern="[0-9]*">` | This exact pattern already existed and worked in this codebase (see Pattern 3); a single field is simpler than 6-box UIs and this app has no design requirement for the boxed look |
| Resend cooldown countdown | A countdown/timer npm package | `useState` + `setInterval` (Pattern 4) | 60-second single-purpose timer; a library adds a dependency for ~10 lines of code, inconsistent with this codebase's existing hand-rolled hook style |
| Server-side OTP generation/hashing/expiry/ZeptoMail integration | Any frontend-side code | runmid-api (separate phase, separate repo) | Out of scope entirely for this repo's plan; the frontend only ever sees HTTP request/response shapes |

**Key insight:** This phase's frontend surface area is deliberately small — it is a UI/contract
change layered on an already-complete state-machine (`useWhatsAppDevice`) and already-complete
two-step modal shell. The temptation to over-build (OTP-input library, countdown library, new
form validation framework) should be resisted; every supporting pattern needed already exists
in this exact codebase, either live or recoverable from git history.

## Common Pitfalls

### Pitfall 1: Error-code naming mismatch with the not-yet-shipped backend
**What goes wrong:** Frontend ships with draft code names (`INVALID_CODE`, `EMAIL_SEND_FAILED`)
that don't match whatever runmid-api's phase actually implements.
**Why it happens:** Cross-repo phases are planned somewhat independently; this exact mismatch
already happened once in this codebase (Phase 21's `INVALID_CODE`/`WRONG_PASSWORD` vs.
runmid-api's shipped `INVALID_OTP`/`INVALID_PASSWORD`).
**How to avoid:** Treat all error-code strings proposed in this research as placeholders. Before
or during execution, re-check runmid-api's actual shipped `domain/errors.go` additions for this
feature and reconcile. Log any mismatch found as a "RESOLVED" follow-up in `STATE.md`, exactly
as Phase 21 did.
**Warning signs:** `extractErrorCode`/`extractHasEmail` silently returning `null`/`true` because
the live backend uses different field names than this research assumed (e.g. `hasEmail` camelCase
vs. `has_email` snake_case — this codebase's wire bodies are snake_case per
`DeviceWireResponse`, so `has_email` is the correct guess, but verify).

### Pitfall 2: Treating the no-email fallback as a rare/untested path
**What goes wrong:** QA/smoke-testing only exercises the "happy path" (email code), and the
OAuth-fallback branch silently regresses.
**Why it happens:** The fallback branch looks like legacy code being kept "just in case."
**How to avoid:** Given the Summary's finding that virtually all current prod users are
Strava-only (no email on file), the fallback branch is actually the MORE commonly hit path
today. Any manual/smoke test plan for this phase must explicitly exercise the no-email path,
not just the new code-input path.
**Warning signs:** A test plan that only covers `has_email: true`.

### Pitfall 3: Auto-send-on-mount firing more than once
**What goes wrong:** Without a ref guard, React's effect re-run semantics (especially under
StrictMode in dev, or re-renders from the parent `Settings` page) could fire `sendCodeMutation`
multiple times, burning the user's one ZeptoMail send and/or hitting a backend rate limit before
they ever see the UI.
**Why it happens:** `useEffect` dependency arrays referencing mutation functions whose identity
changes on every render (if not wrapped correctly) can cause repeated firing.
**How to avoid:** Use the existing `useRef(false)` guard pattern already proven in this exact
file (`hasTriggeredRetryRef`, `wasUnlinkingRef`) — set the ref to `true` synchronously before/
during the first fire, and reset it only in `cancelUnlink`.
**Warning signs:** Multiple "código enviado" network calls in DevTools when opening the reauth
step once.

### Pitfall 4: Resend button re-enabling due to stale closures in the interval
**What goes wrong:** A naive `setInterval` reading a stale `cooldown` value from closure never
reaches 0, or decrements incorrectly across re-renders.
**How to avoid:** Use the functional updater form (`setCooldown((s) => Math.max(0, s - 1))`,
Pattern 4) — never read `cooldown` directly inside the interval callback.

## Code Examples

### Full new service methods (shape to add to `whatsappDeviceApi.ts`)
```typescript
// Source: pattern mirrors existing unlink() in this same file, adjusted for
// the two new endpoints per D-22-7's suggested shape.
async sendUnlinkCode(): Promise<void> {
  await runmidApiClient.post('/api/v1/whatsapp/device/unlink/send-code')
},

async verifyUnlinkCode(code: string): Promise<void> {
  await runmidApiClient.post('/api/v1/whatsapp/device/unlink/verify-code', { code })
},
```

### New `WhatsAppDeviceErrorCode` union (shape to add to `whatsapp-device.types.ts`)
```typescript
// DRAFT — reconcile against runmid-api's actually-shipped sentinel codes
// before/during execution (see Pitfall 1).
export type WhatsAppDeviceErrorCode =
  | 'REAUTH_REQUIRED'   // existing — now additionally carries `has_email` in the 401 body
  | 'INVALID_CODE'      // wrong/expired/no-code-sent, collapsed into one (mirrors the
                        // existing INVALID_OTP precedent's collapsing rationale)
  | 'EMAIL_SEND_FAILED' // ZeptoMail outage/network error on send-code (maps to D-22-6)
  | null
```

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|---------------|--------|
| Password re-auth (`DELETE /device {password}`) | Fresh-OAuth-login re-auth (`login_at` JWT claim) | 2026-12-15 fix | Product had no password auth at all — this was already a dead end before Phase 22 even started |
| Fresh-OAuth-login re-auth (full redirect) | Email OTP (this phase) for users with email; OAuth kept as fallback only | This phase (2026-12-16+) | Removes the full-page-redirect UX for the majority... **except** the data finding above means OAuth is still the majority path until Google login (or an email-backfill) ships |

**Deprecated/outdated:** None of the existing OAuth-reauth plumbing is deprecated by this
phase — it becomes conditional rather than unconditional.

## Assumptions Log

| # | Claim | Section | Risk if Wrong |
|---|-------|---------|---------------|
| A1 | Suggested endpoint paths `POST /api/v1/whatsapp/device/unlink/send-code` / `.../unlink/verify-code` | Code Examples, Architecture Diagram | If runmid-api's phase ships different paths, this repo's service layer needs a one-line path fix — low risk, easy to catch at integration time |
| A2 | Error code names `INVALID_CODE` / `EMAIL_SEND_FAILED` | Code Examples | **Verified risk pattern** — this exact category of mismatch already happened in Phase 21 (see Pitfall 1); must be reconciled against the real backend before shipping, not assumed correct |
| A3 | `has_email` field name (snake_case) on the `REAUTH_REQUIRED` 401 body | Pattern 1, Pitfall 1 | If the backend uses a different field name/shape (e.g. nested, or `hasEmail` camelCase), `extractHasEmail` silently defaults to `true` and the fallback branch never triggers for genuinely emailless users — would manifest as send-code calls failing with an unhandled/unexpected error instead of cleanly falling back |
| A4 | No masked-email display is required in the code-input UI copy | i18n section | If product later wants "sent to j***@gmail.com", the backend would need to additionally return a masked email string — not currently planned; flagged as an Open Question below |

**Everything else in this research (existing code shapes, the Strava/Google email-field finding, the git-recoverable code-input pattern, the existing cooldown-pattern absence) was verified by directly reading source files in this session — see Sources.**

## Open Questions

1. **Does the `REAUTH_REQUIRED` 401 body need a masked email string (e.g. `"j***@gmail.com"`), not just a boolean `has_email`?**
   - What we know: D-22-9's copy will likely want to say "enviamos um código para seu email" — a generic message works without the masked address, but a masked address is friendlier UX.
   - What's unclear: Whether product/UX wants this enhancement now or later.
   - Recommendation: Ship without it (generic copy) for this phase; it's a pure additive enhancement to the contract if wanted later, not a blocker.

2. **Should `verify-code`'s failure response distinguish "wrong code" from "expired code" for the user, or collapse both into one generic message?**
   - What we know: The existing phone-OTP precedent in this exact codebase (`domain.ErrInvalidOTP`) deliberately collapses 7 distinct backend failure modes into one generic "invalid or expired code" sentinel, reasoning that there's no actionable difference for the user (they just need to request a new one either way).
   - What's unclear: Whether this phase's backend planner will follow the same collapsing convention.
   - Recommendation: Follow the existing convention (single `INVALID_CODE` for both) — it's simpler on both ends and has local precedent in this exact codebase.

3. **Does the backend need its own server-side rate limit on `send-code` beyond the 60s UI cooldown?**
   - What we know: D-22-4 only specifies the UI-level cooldown. The dormant phone-OTP flow had a `RATE_LIMITED` sentinel for this exact purpose.
   - What's unclear: Whether runmid-api's phase will add one, and if so, whether the frontend needs a distinct `RATE_LIMITED` error-code branch (vs. folding it into `EMAIL_SEND_FAILED`'s generic retry UI).
   - Recommendation: Add `RATE_LIMITED` to the frontend's error-code union defensively (cheap to add now, costly to add later if the backend does implement it) and route it through the same generic "tentar novamente" UI as `EMAIL_SEND_FAILED` — no distinct copy needed.

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| runmid-api `POST .../unlink/send-code` | Primary code-send flow | ✗ (not yet built — separate phase in sibling repo) | — | Frontend ships independently; real E2E deferred, same precedent as Phase 19/21 |
| runmid-api `POST .../unlink/verify-code` | Primary verify+unlink flow | ✗ (not yet built) | — | Same as above |
| `runmidApiClient` (axios instance w/ JWT injection) | All new HTTP calls | ✓ | Already wired (`src/shared/lib/apiClient.ts`) | — |
| Existing `reauthWithGoogle`/`reauthWithStrava`/OAuth callback plumbing | No-email fallback path | ✓ | Already shipped (post-Phase-21 fix) | — |

**Missing dependencies with no fallback:** None — the two new endpoints are the actual subject
of a separate, parallel runmid-api phase; this frontend phase's plan should build and commit
against the documented contract, then smoke-test for real once that phase ships (same pattern
already used successfully for Phases 19 and 21 in this project).

## Security Domain

### Applicable ASVS Categories

| ASVS Category | Applies | Standard Control |
|---------------|---------|-------------------|
| V2 Authentication | yes | OTP code is a short-lived, single-use re-authentication factor — standard control is server-side expiry/single-use enforcement (backend concern); frontend must never persist the code value beyond the input field's local state |
| V3 Session Management | yes (indirectly) | Existing `login_at` JWT claim mechanism is untouched for the fallback path; the new email-OTP path does not mint a new JWT at all (per D-22-2, verify+unlink is a single direct action, no token re-issuance needed) |
| V4 Access Control | yes | `runmidApiClient`'s existing Bearer-JWT auto-injection — the new endpoints are called with the user's existing session JWT, identical to every other whatsapp-device call; no new auth mechanism introduced |
| V5 Input Validation | yes | Code input should be constrained client-side to numeric, max 6 chars (`inputMode="numeric"`, `maxLength={6}`, `pattern="[0-9]*"`) — this is a UX nicety only; the backend must independently validate format/length server-side (out of this repo's scope) |
| V6 Cryptography | no | Frontend never generates, hashes, or stores the code — purely a pass-through form field |

### Known Threat Patterns for this stack

| Pattern | STRIDE | Standard Mitigation |
|---------|--------|----------------------|
| Code brute-forcing (guessing all 1,000,000 6-digit combinations) | Tampering/Elevation of Privilege | Backend concern (rate-limit verify-code attempts, lock out after N failures) — frontend's only responsibility is to surface the resulting `RATE_LIMITED`/`INVALID_CODE` error cleanly, not to implement any client-side attempt-limiting (easily bypassed) |
| Code interception via email account compromise | Information Disclosure | Out of scope for this phase (inherent tradeoff of email-based OTP vs. phone-based OTP, a decision already locked by D-22-1) |
| Auto-fallback to a weaker auth path on transient errors | Elevation of Privilege (user tricked/forced into a different flow) | D-22-6 explicitly forbids falling back to OAuth on send/verify failures — only an explicit `has_email: false` triggers the fallback UI, never an error response |

## Sources

### Primary (HIGH confidence — read directly in this session)
- `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx` (current state)
- `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts` (current state)
- `src/features/whatsapp-device/services/whatsappDeviceApi.ts` (current state)
- `src/features/whatsapp-device/types/whatsapp-device.types.ts` (current state)
- `src/features/whatsapp-device/i18n/translations.ts` (current state)
- `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx` (current state)
- `src/shared/config/featureFlags.ts` (`GOOGLE_INTEGRATION_ENABLED = false`)
- `src/components/ui/button.tsx`
- `.planning/fixes/whatsapp-unlink-reauth-redesign.md` (this repo)
- `.planning/fixes/device-link-uses-wame-flow.md` (this repo)
- `~/Documents/runmid/runmid-api/.planning/fixes/whatsapp-unlink-reauth-redesign.md` (sibling repo, authoritative backend contract for current mechanism)
- `~/Documents/runmid/runmid-api/internal/whatsappdevice/adapters/handler.go`, `dto.go` (current backend handler + error-code conventions)
- `~/Documents/runmid/runmid-api/internal/whatsappdevice/domain/errors.go` (existing sentinel-error naming convention, incl. the INVALID_OTP-collapsing precedent)
- `~/Documents/runmid/runmid-api/internal/strava/usecases/exchange_token.go` (**verified the Email-field-missing-on-Strava-signup finding directly from source**)
- `~/Documents/runmid/runmid-api/internal/shared/domain/user.go` (User struct's `Email`/`GoogleEmail` field split)
- `~/Documents/runmid/runmid-api/internal/googlehealth/usecases/exchange_token.go` (`ExecuteLogin`, confirmed Google login sets `Email` directly)
- `~/Documents/runmid/runmid-api/.planning/phases/06-whatsapp-device-binding-proxy-expose-user-jwt-protected-endp/06-CONTEXT.md` (endpoint/DTO conventions precedent)
- `git show 8b110d2` (this repo's own history — recovered the original 6-digit single-input code pattern, pre-dating the wa.me pivot)
- `.planning/STATE.md` (Phase 21's INVALID_CODE/WRONG_PASSWORD → INVALID_OTP/INVALID_PASSWORD naming-mismatch incident, used as the basis for Pitfall 1)
- `package.json` (confirmed no OTP-input/countdown library already installed)

### Secondary (MEDIUM confidence)
- None — all findings for this phase were verifiable directly against source in this session; no WebSearch was needed since this is purely a cross-repo contract-design + existing-pattern-extension task, not a third-party-library research task.

### Tertiary (LOW confidence)
- None.

## Metadata

**Confidence breakdown:**
- Standard stack: HIGH — no new libraries, everything is extension of existing code read directly
- Architecture: HIGH — mirrors three already-shipped patterns in the same file/component
- Cross-repo contract (endpoint paths, error codes, `has_email` field): MEDIUM-LOW — these are proposed/draft, not yet confirmed against an actual runmid-api implementation (flagged throughout as a coordination risk with a documented precedent of having gone wrong once already in this exact codebase)
- Pitfalls: HIGH — two of the four pitfalls are documented incidents from this exact codebase's own history, not generic advice

**Research date:** 2026-12-16
**Valid until:** Re-verify the cross-repo contract fields (A1-A3 in Assumptions Log) as soon as runmid-api's companion phase ships — do not treat this research's endpoint/error-code names as final beyond that point.
