# Phase 22: Email OTP replaces OAuth re-login for WhatsApp device unlink - Pattern Map

**Mapped:** 2026-12-16
**Files analyzed:** 5 (all modified, zero new files/folders per RESEARCH.md's "Recommended Project Structure")
**Analogs found:** 5 / 5 (every file's "closest analog" is itself, in its own prior shipped state — this is a pure additive extension of an already-complete feature module, not a greenfield build)

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|-------------------|------|-----------|----------------|---------------|
| `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx` | component | request-response (conditional render on mutation error state) | itself (current shipped state, `needsReauth` branch) | exact |
| `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts` | hook | request-response (TanStack Query mutations) | itself (current shipped state, `unlinkMutation`/`extractErrorCode`) | exact |
| `src/features/whatsapp-device/services/whatsappDeviceApi.ts` | service | CRUD (HTTP POST) | itself (current shipped state, `unlink()` method) | exact |
| `src/features/whatsapp-device/types/whatsapp-device.types.ts` | model (types) | — | itself (current shipped state, `WhatsAppDeviceErrorCode` union) | exact |
| `src/features/whatsapp-device/i18n/translations.ts` | config (i18n dictionary) | — | itself (current shipped state, `translations.ptBR`/`.en`) | exact |
| `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx` | component | event-driven (ref-guarded effect) | itself (current shipped state, `hasTriggeredRetryRef` effect) — **referenced for the Pattern-2 guarded-effect shape, likely not literally modified** unless the auto-send-on-reauth effect is placed here instead of in the modal | exact |

**Note on "closest analog = itself":** Every file in scope already exists and already implements 90% of the target shape (two-step modal, mutation+error-extraction hook, service methods, typed error union, i18n dictionary). This is not a case where an unrelated file is the best match — the best match for "how do I add a new mutation to this hook" is the mutation already in the same hook. Secondary/cross-check analogs for isolated sub-patterns (destructive error banners, OTP-input markup) are listed per-file below where the primary analog doesn't cover that specific detail.

## Pattern Assignments

### `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts` (hook, request-response)

**Analog:** itself, current shipped state (full file read, 135 lines)

**Imports pattern** (lines 1-8):
```typescript
'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { tokenStorage } from '@/shared/lib/apiClient'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { whatsappDeviceApi } from '../services/whatsappDeviceApi'
import { DeviceStatus, WhatsAppDeviceErrorCode } from '../types/whatsapp-device.types'
```

**Error extraction pattern to widen** (lines 24-50) — add `has_email` field and new error-code
literals, do not replace the function shape:
```typescript
interface ErrorBodyShape {
  code?: unknown
}

function extractErrorCode(error: unknown): WhatsAppDeviceErrorCode {
  if (!(error instanceof AxiosError)) return null
  const data = error.response?.data as ErrorBodyShape | undefined
  const code = data?.code
  if (code === 'REAUTH_REQUIRED') {
    return code
  }
  return null
}
```
Widen to (per RESEARCH.md Pattern 1 — exact code to use, already vetted against the Pitfall-1
naming-mismatch risk, treat the new literal names as DRAFT to reconcile against runmid-api at
execution time):
```typescript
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
    code === 'EMAIL_SEND_FAILED' ||
    code === 'RATE_LIMITED'
  ) {
    return code
  }
  return null
}

// Defaults to true (attempt email-code path) unless backend explicitly
// says false. Per D-22-6: a send FAILURE must never silently fall back
// to OAuth -- only an explicit has_email:false does.
function extractHasEmail(error: unknown): boolean {
  if (!(error instanceof AxiosError)) return true
  const data = error.response?.data as ErrorBodyShape | undefined
  return data?.has_email !== false
}
```

**Core mutation pattern to mirror** (lines 78-87, `unlinkMutation`):
```typescript
const unlinkMutation = useMutation({
  mutationFn: () => whatsappDeviceApi.unlink(),
  onSuccess: () => {
    queryClient.setQueryData(whatsappDeviceKeys.status, null)
  },
})

const unlink = () => {
  unlinkMutation.mutate()
}
```
New mutations to add, same shape (per RESEARCH.md Pattern 1):
```typescript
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

**Reset/cancel pattern to extend** (lines 111-116, `cancelUnlink` — must also reset the two new
mutations so reopening the modal starts clean, and must reset any ref-guard state the card/modal
owns for the auto-send effect):
```typescript
const cancelUnlink = () => {
  unlinkMutation.reset()
}
```

**Return shape pattern** (lines 118-134) — existing keys unchanged, add `hasEmailOnFile`,
`sendCode`/`isSendingCode`/`sendCodeErrorCode`, `verifyCode`/`isVerifyingCode`/`verifyCodeErrorCode`,
`resendCode` (same function as `sendCode`, exposed separately only if the modal needs a distinct
label, otherwise reuse):
```typescript
return {
  isLinked: !!status,
  linkedPhone: status?.phone ?? null,
  linkedAt: status?.linkedAt ?? null,
  isLoadingStatus,

  unlink,
  isUnlinking: unlinkMutation.isPending,
  unlinkErrorCode: extractErrorCode(unlinkMutation.error),
  cancelUnlink,

  reauthWithGoogle: () => reauthenticate('google'),
  reauthWithStrava: () => reauthenticate('strava'),
  isConnectingGoogle,
  isConnectingStrava,
}
```

---

### `src/features/whatsapp-device/services/whatsappDeviceApi.ts` (service, CRUD)

**Analog:** itself, current shipped state (full file read, 82 lines)

**Imports pattern** (lines 1-3):
```typescript
import { AxiosError } from 'axios'
import { runmidApiClient } from '@/shared/lib/apiClient'
import { DeviceStatus } from '../types/whatsapp-device.types'
```

**Core CRUD method pattern to mirror** (lines 78-80, `unlink()` — no body, no return value, auth
handled transparently by `runmidApiClient`'s interceptors):
```typescript
async unlink(): Promise<void> {
  await runmidApiClient.delete('/api/v1/whatsapp/device')
},
```

**New methods to add** (per RESEARCH.md Code Examples, D-22-7's suggested endpoint shape — DRAFT
paths, reconcile against runmid-api's actually-shipped routes before/during execution):
```typescript
async sendUnlinkCode(): Promise<void> {
  await runmidApiClient.post('/api/v1/whatsapp/device/unlink/send-code')
},

async verifyUnlinkCode(code: string): Promise<void> {
  await runmidApiClient.post('/api/v1/whatsapp/device/unlink/verify-code', { code })
},
```

**Doc-comment convention to follow** (lines 68-77 show the existing style — explain the backend
gate, link to the relevant `.planning/fixes/*.md`, note what the caller must do on failure):
```typescript
/**
 * Unlink the current device. Gated by backend re-auth freshness, not a
 * request body -- no credentials, no payload. ...
 * See `.planning/fixes/whatsapp-unlink-reauth-redesign.md`.
 */
```

---

### `src/features/whatsapp-device/types/whatsapp-device.types.ts` (model/types)

**Analog:** itself, current shipped state (full file read, 51 lines)

**Union-type pattern to widen** (line 50):
```typescript
export type WhatsAppDeviceErrorCode = 'REAUTH_REQUIRED' | null
```
Per RESEARCH.md Code Examples (DRAFT — reconcile against runmid-api before shipping):
```typescript
export type WhatsAppDeviceErrorCode =
  | 'REAUTH_REQUIRED'   // existing -- now additionally carries `has_email` in the 401 body
  | 'INVALID_CODE'      // wrong/expired/no-code-sent, collapsed into one
  | 'EMAIL_SEND_FAILED' // ZeptoMail outage/network error on send-code
  | 'RATE_LIMITED'      // defensive addition per Open Question 3, routed through same generic UI as EMAIL_SEND_FAILED
  | null
```

**JSDoc convention to follow** (lines 28-49) — explain each sentinel's trigger condition, the
caller's required response, and link back to the fix doc that introduced the mechanism. Add
matching doc blocks for the three new literals, noting the Pitfall-1 naming-mismatch risk inline
so future readers know these are drafts pending backend confirmation.

---

### `src/features/whatsapp-device/i18n/translations.ts` (config, i18n dictionary)

**Analog:** itself, current shipped state (full file read, 52 lines)

**Dictionary shape to extend** (lines 1-19, `ptBR` object — add keys alongside existing ones, do
not restructure):
```typescript
export const translations = {
  ptBR: {
    // ...existing keys unchanged (title, description, statusLinked, unlinkButton,
    // linkedSincePrefix, modalTitle, modalDescription, confirmButton, cancelButton,
    // reauthTitle, reauthGoogleButton, reauthStravaButton, loadingStatus,
    // errorReauthRequired, errorGeneric)
  },
  en: { /* mirrored */ },
}
```

**New keys to add** (exact copy from `22-UI-SPEC.md`'s Copywriting Contract table — this is the
binding source of truth for strings, not a suggestion):
```typescript
reauthEmailDescription: 'Enviamos um código de 6 dígitos para o seu email. Digite abaixo para confirmar e desvincular o número.',
codeInputPlaceholder: '000000',
resendCodeButton: 'Reenviar código',
resendCodeCooldownPrefix: 'Reenviar em ', // interpolate with `${n}s`
sendingCodeLabel: 'Enviando código...',
verifyingCodeLabel: 'Confirmando...',
errorInvalidCode: 'Código inválido ou expirado. Solicite um novo código.',
errorEmailSendFailed: 'Não conseguimos enviar o código agora. Tente novamente.',
retryButton: 'Tentar novamente',
errorReauthRequiredNoEmail: 'Não encontramos um email cadastrado na sua conta. Por segurança, confirme sua identidade continuando com Google ou Strava.',
```

**Accessor pattern unchanged** (lines 42-51, `getTranslations()` — always returns `translations.ptBR`,
no locale-switching logic exists in this feature; do not add any):
```typescript
export function getTranslations(): WhatsAppDeviceTranslations {
  return translations.ptBR
}
```

---

### `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx` (component, request-response)

**Analog:** itself, current shipped state (full file read, 131 lines)

**Imports pattern** (lines 1-6):
```typescript
'use client'

import { Loader2, X } from 'lucide-react'
import { getTranslations } from '../i18n/translations'
import { WhatsAppDeviceErrorCode } from '../types/whatsapp-device.types'
import { GOOGLE_INTEGRATION_ENABLED } from '@/shared/config/featureFlags'
```

**Shell/overlay pattern to keep unchanged** (lines 50-58):
```typescript
<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
  <div className="relative mx-4 w-full max-w-sm bg-background-secondary rounded-2xl border border-border p-8 text-center animate-in zoom-in-95 fade-in duration-300">
    <button
      onClick={onClose}
      className="absolute top-4 right-4 text-foreground-muted hover:text-foreground transition-colors"
    >
      <X className="w-5 h-5" />
    </button>
```

**Branch condition to replace** (line 48) — the single boolean must become a 3-way (or
2-boolean) decision per UI-SPEC's state machine (`needsReauth && hasEmailOnFile` → code-input
states A-E, `needsReauth && !hasEmailOnFile` → state F OAuth fallback):
```typescript
const needsReauth = errorCode === 'REAUTH_REQUIRED'
```

**OAuth-buttons block to KEEP VERBATIM, re-gate only its trigger condition** (lines 60-95) — per
D-22-9 and UI-SPEC state F, this exact JSX stays, only the surrounding `if` condition and the
description-text key change (`t.errorReauthRequired` → `t.errorReauthRequiredNoEmail`):
```typescript
{GOOGLE_INTEGRATION_ENABLED && (
  <button
    onClick={onReauthGoogle}
    disabled={isConnectingGoogle || isConnectingStrava}
    className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80 disabled:opacity-50 disabled:cursor-not-allowed"
  >
    {isConnectingGoogle && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
    {t.reauthGoogleButton}
  </button>
)}
<button
  onClick={onReauthStrava}
  disabled={isConnectingGoogle || isConnectingStrava}
  className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
>
  {isConnectingStrava && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
  {t.reauthStravaButton}
</button>
```

**Loading-row pattern to mirror for new states A/C** (lines 106-110, step-1's `Confirmando...`
row — copy this exact shape for "Enviando código..." and the verify-button's spinner state):
```typescript
<div className="w-full flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold justify-center">
  <Loader2 className="w-3.5 h-3.5 animate-spin" />
  Confirmando...
</div>
```

**Secondary/tertiary pill button pattern** (lines 88-93, `Cancelar` — reuse verbatim for
"Reenviar código"/"Tentar novamente", swapping only label/onClick/disabled):
```typescript
<button
  onClick={onClose}
  className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
>
  {t.cancelButton}
</button>
```

**Cross-feature analog — 6-digit code input markup** (recovered from git history, NOT the
currently-checked-out file; fetch via `git show 8b110d2:src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx`
if a fresh look is needed during execution — already captured here in full):
```typescript
// Source: git show 8b110d2 (deleted, pre-Phase-21 WhatsAppDeviceCard.tsx)
<input
  type="text"
  inputMode="numeric"
  maxLength={6}
  pattern="[0-9]*"
  value={code}
  onChange={(e) => setCode(e.target.value)}
  placeholder={t.placeholderCode}
  className="w-full px-4 py-2.5 rounded-xl bg-background text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-accent placeholder:text-foreground-muted mb-3"
/>
```
**UI-SPEC's upgraded version of this input** (state B, per `22-UI-SPEC.md` line 128 — use this
exact className, not the git-recovered one verbatim, since UI-SPEC adds the larger/spaced digit
styling and swaps background token):
```typescript
<input
  type="text"
  inputMode="numeric"
  maxLength={6}
  pattern="[0-9]*"
  value={code}
  onChange={(e) => setCode(e.target.value)}
  placeholder={t.codeInputPlaceholder}
  className="w-full px-4 py-2.5 rounded-xl bg-background-tertiary text-foreground text-center text-lg font-bold tracking-[0.3em] border border-border focus:outline-none focus:ring-2 focus:ring-accent placeholder:text-foreground-muted placeholder:tracking-normal placeholder:text-sm placeholder:font-normal mb-3"
/>
```

**Cross-feature analog — destructive error banner for state E (send failure)** (this exact shape
does not exist yet in `whatsapp-device`, pull from `PlansSection.tsx` / `WhatsAppCTA.tsx`, both
already-shipped siblings using the identical Tailwind convention cited in UI-SPEC's Color
section):
```typescript
// Source: src/features/settings/components/PlansSection.tsx lines 126-130
{error && (
  <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
    {error}
  </div>
)}
```
Apply the same classes for state D's inline invalid-code text, per UI-SPEC (smaller, no border,
below the input): `className="text-xs text-red-400 mt-1 mb-3"` + `{t.errorInvalidCode}`.

---

### `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx` (component, event-driven)

**Analog:** itself, current shipped state (full file read, 131 lines) — read primarily to copy
the ref-guarded-effect shape (RESEARCH.md Pattern 2) for D-22-3's auto-send-on-reauth-entry
behavior. Whether this effect lives here or inside the modal is a Claude's-Discretion
implementation choice; the pattern is identical either way.

**Guarded-effect pattern to mirror exactly** (lines 47-58, `hasTriggeredRetryRef`):
```typescript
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
New effect to add (shape only, per RESEARCH.md Pattern 2 — adapt the guard conditions to fire
`sendCodeMutation`/`sendCode()` once per reauth-step entry, reset the ref in `cancelUnlink`):
```typescript
const hasTriggeredSendCodeRef = useRef(false)
useEffect(() => {
  if (hasTriggeredSendCodeRef.current) return
  if (unlinkErrorCode !== 'REAUTH_REQUIRED') return
  if (!hasEmailOnFile) return

  hasTriggeredSendCodeRef.current = true
  sendCode()
}, [unlinkErrorCode, hasEmailOnFile, sendCode])
```

**Auto-close-on-success pattern (unrelated, keep as-is)** (lines 32-38, `wasUnlinkingRef`) — not
modified by this phase, shown only so the new effect's placement/style stays visually consistent
with the two effects already in this file.

**Props threading pattern into the modal** (lines 101-115) — the new mutation state
(`sendCode`, `isSendingCode`, `sendCodeErrorCode`, `verifyCode`, `isVerifyingCode`,
`verifyCodeErrorCode`, `hasEmailOnFile`, cooldown state) gets threaded through exactly like the
existing OAuth props:
```typescript
<UnlinkConfirmModal
  isOpen={isUnlinkModalOpen}
  phone={linkedPhone ?? ''}
  isSubmitting={isUnlinking}
  errorCode={unlinkErrorCode}
  onConfirm={unlink}
  onClose={() => {
    setIsUnlinkModalOpen(false)
    cancelUnlink()
  }}
  onReauthGoogle={reauthWithGoogle}
  onReauthStrava={reauthWithStrava}
  isConnectingGoogle={isConnectingGoogle}
  isConnectingStrava={isConnectingStrava}
/>
```

## Shared Patterns

### TanStack Query mutation + typed error-code extraction
**Source:** `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts` lines 24-50, 78-87
**Apply to:** `useWhatsAppDevice.ts`'s two new mutations (`sendCodeMutation`, `verifyCodeMutation`)
```typescript
const unlinkMutation = useMutation({
  mutationFn: () => whatsappDeviceApi.unlink(),
  onSuccess: () => {
    queryClient.setQueryData(whatsappDeviceKeys.status, null)
  },
})
```

### Ref-guarded one-shot effect
**Source:** `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx` lines 47-58
**Apply to:** D-22-3's auto-send-on-reauth-entry effect (prevents duplicate ZeptoMail sends per
Pitfall 3 in RESEARCH.md)
```typescript
const guardRef = useRef(false)
useEffect(() => {
  if (guardRef.current) return
  // ...condition checks...
  guardRef.current = true
  // ...fire once...
}, [/* deps */])
```

### Destructive/error banner styling
**Source:** `src/features/settings/components/PlansSection.tsx` lines 126-130 (also:
`src/features/whatsapp-cta/components/WhatsAppCTA.tsx` line 71)
**Apply to:** State E (send-failure banner) and state D (inline invalid-code text) in
`UnlinkConfirmModal.tsx`
```typescript
<div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center">
  {error}
</div>
```

### Pill button variants (primary accent / tertiary neutral)
**Source:** `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx` lines 80-93
**Apply to:** "Confirmar código" (accent, same as `onReauthStrava`'s button class), "Reenviar
código"/"Tentar novamente" (tertiary, same as `onClose`'s button class)
```typescript
// Primary/accent
className="w-full px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
// Tertiary/neutral
className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
```

### Functional-updater countdown timer (no existing primitive — build minimal, per RESEARCH.md Pattern 4)
**Source:** New pattern, no analog exists in this codebase (verified via
`grep -rn "cooldown\|countdown\|setInterval" src/` — only unrelated hits)
**Apply to:** The 60-second resend cooldown in `UnlinkConfirmModal.tsx` (or
`WhatsAppDeviceCard.tsx`, wherever the effect lands)
```typescript
const [cooldown, setCooldown] = useState(0)

useEffect(() => {
  if (cooldown <= 0) return
  const interval = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000)
  return () => clearInterval(interval)
}, [cooldown])
// On successful send/resend: setCooldown(60)
// Button: disabled={cooldown > 0}, label: cooldown > 0 ? `${t.resendCodeCooldownPrefix}${cooldown}s` : t.resendCodeButton
```

## No Analog Found

| File | Role | Data Flow | Reason |
|------|------|-----------|--------|
| (none) | — | — | Every file in scope is a modification to an existing, already-shipped file; RESEARCH.md explicitly confirms "No new files/folders — every change lands inside the existing feature module." The only sub-pattern with no in-repo precedent is the countdown timer, which is covered above under Shared Patterns with an explicit from-scratch recipe (RESEARCH.md Pattern 4) rather than an analog file. |

## Metadata

**Analog search scope:** `src/features/whatsapp-device/` (primary — every target file lives
here), `src/features/settings/`, `src/features/whatsapp-cta/`, `src/features/chat/` (secondary,
for the destructive-banner and pill-button cross-checks), git history commit `8b110d2` (for the
pre-Phase-21 single-input OTP markup, since Phase 21's wa.me pivot deleted the only prior
single-field code input in this codebase).
**Files scanned:** 8 (5 target files read in full + `PlansSection.tsx` targeted read +
`git show 8b110d2` full deleted-file read + grep sweeps for `bg-red-500/10` and
`cooldown|countdown|setInterval`)
**Pattern extraction date:** 2026-12-16
