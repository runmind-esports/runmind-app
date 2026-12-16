---
phase: 22-email-otp-replaces-whatsapp-otp-for-device-re-link-via-zepto
verified: 2026-12-16T22:00:00Z
status: human_needed
score: 7/7 must-have truths verified
overrides_applied: 0
human_verification:
  - test: "Full end-to-end smoke test of the 6-state email-OTP flow against the real runmid-api endpoints (POST /api/v1/whatsapp/device/unlink/send-code, POST /api/v1/whatsapp/device/unlink/verify-code) once runmid-api's companion backend phase ships"
    expected: "Code is auto-sent on REAUTH_REQUIRED with has_email true; entering a valid 6-digit code unlinks the device in one call; invalid code shows errorInvalidCode and stays on the input step; resend respects the 60s cooldown; has_email: false shows the OAuth buttons; a 500/network failure on send or verify shows the generic error banner, never a silent success or an unannounced OAuth fallback"
    why_human: "The two backend endpoints this phase calls do not exist yet in the sibling runmid-api repo (documented in PLAN.md objective, CONTEXT.md D-22-7, and REVIEW.md WR-05) — there is nothing live to hit, so this cannot be exercised programmatically or manually right now. Same precedent as Phase 19 Plan 02 and Phase 21: the frontend is verified code-complete against the documented draft contract, and the real integration test is deferred until the backend ships."
  - test: "Visual/UX check of the 6 rendered states (auto-sending spinner, code-input with tracking-wide digits, verifying spinner, inline invalid-code error, send-failure banner, OAuth fallback) in a real browser"
    expected: "All states render with correct spacing/contrast per 22-UI-SPEC.md, the modal shell (overlay/card/close button) is visually identical across all steps, and the resend countdown text updates smoothly every second"
    why_human: "Visual appearance and real-time countdown behavior are not verifiable via static code analysis"
---

# Phase 22: Email OTP replaces OAuth re-login for WhatsApp device unlink — Verification Report

**Phase Goal (ROADMAP.md):** Replace the full Google/Strava OAuth re-login step (triggered on `401 REAUTH_REQUIRED`) in the WhatsApp device unlink/switch flow with an email OTP sent via ZeptoMail. Verifying the code unlinks the device directly (combined verify+unlink on the backend) instead of redirecting the user through a full OAuth login.

**Verified:** 2026-12-16
**Status:** human_needed
**Re-verification:** No — initial verification

**Scope note (explicitly honored):** This phase is frontend-only by design. The two backend endpoints it depends on (`POST /api/v1/whatsapp/device/unlink/send-code`, `POST /api/v1/whatsapp/device/unlink/verify-code`) are not yet shipped in the sibling `runmid-api` repo. This is documented and expected (same precedent as Phase 19/21) and is **not** treated as a verification failure. This report verifies that the frontend correctly implements the documented draft contract, UI states, and locked CONTEXT.md decisions (D-22-1 through D-22-10).

---

## Goal Achievement

### Observable Truths (from PLAN frontmatter `must_haves.truths`)

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| 1 | When DELETE /device returns 401 REAUTH_REQUIRED and `has_email !== false`, a 6-digit email code is sent automatically (no manual "send" click) and a code-input UI appears | ✓ VERIFIED | `WhatsAppDeviceCard.tsx:84-92` — ref-guarded `hasTriggeredSendCodeRef` effect fires `sendCode()` exactly once when `unlinkErrorCode === 'REAUTH_REQUIRED' && hasEmailOnFile === true`. `useWhatsAppDevice.ts:75-79` `extractHasEmail` defaults to `true` unless `has_email === false`. `UnlinkConfirmModal.tsx:198-221` renders the code-input UI once `isSendingCode` resolves to `false` with no error. |
| 2 | User can enter the 6-digit code and submit to verify + unlink in a single action (no separate verify-then-unlink round trip) | ✓ VERIFIED | `whatsappDeviceApi.ts:107-109` `verifyUnlinkCode(code)` is a single `POST .../verify-code` call. `useWhatsAppDevice.ts:122-127` `verifyCodeMutation`'s `onSuccess` clears the device-status query cache directly — no second unlink call issued. `UnlinkConfirmModal.tsx:230-237` the "Confirmar código" button calls `onVerifyCode(code)` directly. |
| 3 | An invalid/expired code shows an inline error and keeps the user on the code-input step (no step regression, no silent OAuth fallback) | ✓ VERIFIED | `UnlinkConfirmModal.tsx:222-227` renders `t.errorInvalidCode` for `verifyCodeErrorCode === 'INVALID_CODE'` and a generic `t.errorGeneric` fallback for any other truthy code (added by WR-01 fix, commit `b0e5441`), both rendered inline below the input, never switching to the `!hasEmailOnFile` branch. The outer state-selection ternary (`!hasEmailOnFile ? F : sendCodeErrorCode ? E : isSendingCode ? A : B/C/D`) never examines `verifyCodeErrorCode` as a branch condition, so a verify failure cannot regress the step or trigger OAuth fallback. |
| 4 | User can resend the code after a 60-second cooldown; the resend button is disabled with a countdown during the cooldown | ✓ VERIFIED | `UnlinkConfirmModal.tsx:82-99` cooldown timer (`setInterval` + functional updater) starts at 60 on a successful send (`wasSendingCodeRef` transition). `:238-246` resend button `disabled={cooldown > 0}`, label switches to `${t.resendCodeCooldownPrefix}${cooldown}s` while counting down. |
| 5 | If sending the code fails (not a missing-email case), a generic error banner + "Tentar novamente" button renders — never a fallback to OAuth | ✓ VERIFIED | `UnlinkConfirmModal.tsx:176-197` State E renders `t.errorEmailSendFailed` banner + `onResendCode` "Tentar novamente"/retryButton, gated strictly behind `hasEmailOnFile` being true first in the ternary chain (`!hasEmailOnFile ? F : sendCodeErrorCode ? E : ...`) — a send failure with `hasEmailOnFile === true` can never reach State F. |
| 6 | If the user has no email on file (`has_email === false`), the existing Google/Strava OAuth buttons render unchanged in the same visual slot, with updated explanatory copy | ✓ VERIFIED | `UnlinkConfirmModal.tsx:141-175` State F keeps the Google (`GOOGLE_INTEGRATION_ENABLED`-gated)/Strava/Cancelar button JSX and classNames byte-for-byte from the pre-Phase-22 version, only the description text was swapped to `t.errorReauthRequiredNoEmail` (confirmed new key exists in both `ptBR`/`en` dictionaries). |
| 7 | After a successful code verification, the device card reflects the unlinked state immediately via query cache invalidation, same as the existing unlink success path | ✓ VERIFIED | `useWhatsAppDevice.ts:122-127` `verifyCodeMutation.onSuccess` calls `queryClient.setQueryData(whatsappDeviceKeys.status, null)` — identical pattern/behavior to `unlinkMutation.onSuccess` (`:107-112`). `WhatsAppDeviceCard.tsx` derives `isLinked` from the same query, so the card re-renders to the not-linked view automatically. |

**Score:** 7/7 truths verified in code.

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/features/whatsapp-device/types/whatsapp-device.types.ts` | `WhatsAppDeviceErrorCode` widened with `INVALID_CODE`, `EMAIL_SEND_FAILED`, `RATE_LIMITED` | ✓ VERIFIED | Lines 61-66, all three literals present + reconciliation-caveat JSDoc (lines 51-59). |
| `src/features/whatsapp-device/services/whatsappDeviceApi.ts` | `sendUnlinkCode()`/`verifyUnlinkCode(code)` HTTP methods | ✓ VERIFIED | Lines 94-109, both call `runmidApiClient.post` against the documented draft paths; `verifyUnlinkCode` sends `{ code }` body. |
| `src/features/whatsapp-device/i18n/translations.ts` | New ptBR + en copy keys | ✓ VERIFIED | All 10 planned keys present in both `ptBR`/`en` (plus an 11th, `verifyButton`, added by the WR-03 fix) — `reauthEmailDescription`, `codeInputPlaceholder`, `resendCodeButton`, `resendCodeCooldownPrefix`, `sendingCodeLabel`, `verifyingCodeLabel`, `errorInvalidCode`, `errorEmailSendFailed`, `retryButton`, `errorReauthRequiredNoEmail`, `verifyButton`. Copy text matches the plan's specified strings exactly. |
| `src/features/whatsapp-device/hooks/useWhatsAppDevice.ts` | `sendCodeMutation`, `verifyCodeMutation`, `extractHasEmail`, `hasEmailOnFile` in return shape | ✓ VERIFIED | `sendCodeMutation`/`verifyCodeMutation` (lines 118-127), `extractHasEmail` (lines 75-79), hook returns `hasEmailOnFile`/`sendCode`/`isSendingCode`/`sendCodeErrorCode`/`verifyCode`/`isVerifyingCode`/`verifyCodeErrorCode`/`unlinkFailed` (lines 183-197). |
| `src/features/whatsapp-device/components/UnlinkConfirmModal.tsx` | 6-state (A-F) `needsReauth` UI, min 150 lines | ✓ VERIFIED | 298 lines. All 6 states present and gated correctly (traced above). |
| `src/features/whatsapp-device/components/WhatsAppDeviceCard.tsx` | Ref-guarded auto-send effect + new props threaded | ✓ VERIFIED | `hasTriggeredSendCodeRef` (lines 84-92), 7 new props threaded into `<UnlinkConfirmModal>` (lines 151-157), reset on modal close (line 145). |

### Key Link Verification

| From | To | Via | Status | Details |
|------|-----|-----|--------|---------|
| `UnlinkConfirmModal.tsx` | `useWhatsAppDevice.ts` | props threaded through `WhatsAppDeviceCard` | ✓ WIRED | `hasEmailOnFile`, `isSendingCode`, `sendCodeErrorCode`, `isVerifyingCode`, `verifyCodeErrorCode`, `onVerifyCode`, `onResendCode` all declared in `UnlinkConfirmModalProps` (lines 21-27) and consumed in the render branches, not just declared. |
| `useWhatsAppDevice.ts` | `whatsappDeviceApi.ts` | `useMutation` mutationFn | ✓ WIRED | `sendCodeMutation`/`verifyCodeMutation` call `whatsappDeviceApi.sendUnlinkCode()`/`.verifyUnlinkCode(code)` directly (lines 118-127). |
| `whatsappDeviceApi.ts` | `runmidApiClient` | `POST /api/v1/whatsapp/device/unlink/{send-code,verify-code}` | ✓ WIRED (to draft contract) | `runmidApiClient.post` calls present and correctly targeted at the documented draft paths. Backend side does not exist yet (expected, see scope note) — this is a code-level wiring check, not a live integration check. |

### Data-Flow Trace (Level 4)

| Artifact | Data Variable | Source | Produces Real Data | Status |
|----------|---------------|--------|---------------------|--------|
| `UnlinkConfirmModal` code-input states | `sendCodeErrorCode`/`verifyCodeErrorCode`/`hasEmailOnFile`/`isSendingCode`/`isVerifyingCode` | `useWhatsAppDevice()` mutation state, surfaced via `extractErrorCode`/`extractHasEmail` reading `AxiosError.response.data` | N/A — real HTTP responses once backend ships; no hardcoded/static values in the frontend | ✓ FLOWING (frontend side) — every rendered state is driven by live TanStack Query mutation state, not a static stub. Backend data source does not exist yet (documented, expected). |

No hollow props or hardcoded empty-state stubs found — "Known Stubs: None" in SUMMARY.md is accurate; confirmed independently via source read.

### Requirements Coverage

Phase frontmatter declares `requirements: []`. ROADMAP.md explicitly states: `**Requirements**: TBD (no requirement IDs assigned to this phase -- phase_req_ids is null in REQUIREMENTS.md)`. Cross-checked `.planning/REQUIREMENTS.md` — no `Phase 22` entries found. **No orphaned requirements.** Consistent with the task framing — none expected.

### Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| `i18n/translations.ts` | 16-17, 46-47 | `errorReauthRequired` key defined but no longer referenced anywhere in the feature (pre-Phase-22 generic reauth copy, superseded by the state machine) | ℹ️ Info | Dead code, not a defect (REVIEW.md IN-01, not in the critical/warning fix scope, correctly left unfixed) |
| `i18n/translations.ts` | 15, 46 | `loadingStatus` key defined but never wired into the loading skeleton | ℹ️ Info | Dead code (REVIEW.md IN-01, unfixed by design — info-level, outside fix scope) |
| `components/WhatsAppDeviceCard.tsx` | ~123 | `new Date(linkedAt ?? '').toLocaleDateString('pt-BR')` unguarded against invalid dates | ℹ️ Info | Pre-existing from Phase 21, unrelated to Phase 22's scope (REVIEW.md IN-02, not in fix scope) |
| `components/WhatsAppDeviceCard.tsx` | 56-75, 85-92 | `useEffect` deps include unmemoized function identities (`unlink`, `sendCode`, `router`) — cosmetic, correctness preserved by ref guards | ℹ️ Info | REVIEW.md IN-03, info-level, not in fix scope |
| `components/UnlinkConfirmModal.tsx` | 82-86 | Cooldown `setInterval` recreated every tick (keyed on `cooldown` value, not a boolean) | ℹ️ Info | REVIEW.md IN-04, info-level, not in fix scope, no functional bug |

No `TBD`/`FIXME`/`XXX`/`TODO`/`HACK`/`PLACEHOLDER` markers found in any of the 6 files modified by this phase (`grep` sweep clean). No blocker-level anti-patterns found.

### Code Review Findings — Confirmed Fixed

Independently re-verified (not trusting REVIEW-FIX.md's claims) by reading the current source and matching against each finding:

| ID | Finding | Fix Claimed | Verified in Current Code |
|----|---------|-------------|---------------------------|
| CR-01 (Critical) | Unlink failures on unrecognized error codes silently treated as success (modal auto-closes without unlinking) | Expose `unlinkMutation.isError` as `unlinkFailed`, gate auto-close on `!unlinkFailed` | ✓ CONFIRMED — `useWhatsAppDevice.ts:183` returns `unlinkFailed: unlinkMutation.isError`; `WhatsAppDeviceCard.tsx:41-46` gates the auto-close effect on `!unlinkFailed` instead of `unlinkErrorCode === null`; `UnlinkConfirmModal.tsx:266-270` renders `t.errorGeneric` banner on the plain-confirm step when `unlinkFailed` is true. |
| WR-01 | `verifyCodeErrorCode` failures other than `INVALID_CODE` show no feedback | Add generic-error branch for any truthy non-`INVALID_CODE` value | ✓ CONFIRMED — `UnlinkConfirmModal.tsx:225-227`. |
| WR-02 | OTP input accepts non-numeric characters | Strip non-digits in `onChange` | ✓ CONFIRMED — `UnlinkConfirmModal.tsx:218`: `e.target.value.replace(/\D/g, '').slice(0, 6)`. |
| WR-03 | Hardcoded non-translated "Confirmar código" string | Add `verifyButton` i18n key | ✓ CONFIRMED — `translations.ts:26,56` (`verifyButton`), used at `UnlinkConfirmModal.tsx:236`. |
| WR-04 | Stale `?retry_unlink=1` can trigger an unguarded auto-unlink later in the session | Clear param / set guard unconditionally once status resolves | ✓ CONFIRMED — `WhatsAppDeviceCard.tsx:61-75`: `hasTriggeredRetryRef.current = true` and `router.replace(...)` now run unconditionally once `isLoadingStatus` resolves, before the `isLinked` check. |
| WR-05 (Skipped, by design) | Frontend ships against an explicitly unconfirmed backend contract (DRAFT endpoint paths/error codes/`has_email` field name) | Not auto-fixable — requires cross-repo coordination; no test framework configured to add a contract test | ✓ CONFIRMED skip is reasonable — this is a release-process risk, not a code defect. All DRAFT names remain clearly flagged in code comments (`types/whatsapp-device.types.ts:51-59`, `services/whatsappDeviceApi.ts:89-92,104-105`). This is the one item that cannot be closed from this repo alone. |

All 5 claimed fixes are real, not just documented. The 1 skipped finding (WR-05) is appropriately a release-process risk flagged for cross-repo coordination, not a code defect — consistent with the task's explicit instruction not to fail verification on this basis.

### Build/Lint/Type Gates (independently re-run, not trusting SUMMARY.md's claim)

- `npx tsc --noEmit` → exit 0, zero errors.
- `npm run lint` → exit 0, zero errors (6 pre-existing `<img>` warnings in unrelated files, zero new warnings in whatsapp-device files).
- `npm run build` → `✓ Compiled successfully`, all 17 static pages generated, `/settings` route builds clean (this is where `WhatsAppDeviceCard`/`UnlinkConfirmModal` are mounted).

### Grep Sweep (plan's own `<verification>` #4 — OAuth fallback not deleted)

`grep -rc "reauthWithGoogle\|reauthWithStrava\|WHATSAPP_PENDING_UNLINK_KEY" src/features/whatsapp-device/` returns non-zero matches in `index.ts`, `useWhatsAppDevice.ts`, `WhatsAppDeviceCard.tsx` — OAuth-fallback plumbing confirmed intact, not deleted.

### Commit Integrity

All 8 commit hashes referenced in SUMMARY.md and REVIEW-FIX.md (`8323400`, `1c92acb`, `b567f20`, `c97003b`, `b0e5441`, `9bdddf2`, `167338d`, `62141b1`) were independently located in `git log` with messages and diffs matching the claimed changes — no fabricated or mismatched commit references.

### Human Verification Required

See frontmatter `human_verification` section above — two items, both rooted in the same underlying cause (backend endpoints not yet shipped) plus one pure-visual check. Status is `human_needed` rather than `passed` because the full end-to-end flow cannot be exercised today, consistent with this project's own precedent (Phase 19's VERIFICATION.md used the identical `human_needed` status for the identical backend-not-yet-shipped situation).

### Gaps Summary

No blocking gaps. All 7 observable truths from the plan's `must_haves.truths` are verified as correctly implemented in the frontend code, all 6 required artifacts exist and are substantive (not stubs), all 3 key links are wired, the one Critical review finding (CR-01) and 4 of 5 Warning findings are confirmed fixed in the current source (not just claimed), and `npm run build`/`npm run lint`/`npx tsc --noEmit` all pass clean. The remaining skipped finding (WR-05) is an explicitly-scoped, expected release-process risk — the draft backend contract — not a code defect, and matches the documented, approved precedent from Phases 19 and 21. The phase goal ("replace OAuth re-login with email OTP, verify+unlink combined") is achieved on the frontend side to the full extent possible without the backend existing.

---

_Verified: 2026-12-16_
_Verifier: Claude (gsd-verifier)_
