# Phase 22: Email OTP replaces OAuth re-login for WhatsApp device unlink - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-16
**Phase:** 22-email-otp-replaces-whatsapp-otp-for-device-re-link-via-zepto
**Areas discussed:** Email ausente (contas só Strava), Fallback se ZeptoMail falhar, Gatilho do envio do código, Formato e expiração do código

---

## Scope correction (before gray-area discussion)

The phase was originally created with the assumption "email replaces WhatsApp OTP for device
linking." Investigation of the actual shipped code (post Phase 21 fixes) revealed that assumption
was wrong: device *linking* already moved to the wa.me/QR flow (no OTP at all), and the only
remaining reauth step is a full Google/Strava OAuth redirect gating device *unlink*. The user
confirmed the corrected scope before any gray-area questions:

| Option | Description | Selected |
|--------|-------------|----------|
| Sim, exatamente isso | Email replaces the OAuth redirect step as reauth before unlink | ✓ |
| Mantém os dois | Email as an additional option alongside Google/Strava | |

**User's choice:** "Sim, exatamente isso" — email fully replaces the OAuth re-login step.

Also confirmed up front: verify-and-unlink should be combined into one backend call rather than a
separate verify-then-retry-unlink round trip.

| Option | Description | Selected |
|--------|-------------|----------|
| Backend já desvincula direto (verify-and-unlink combinados) | One endpoint verifies the code and unlinks | ✓ |
| Backend só confirma identidade, frontend repete o unlink depois | Verify mints a reauth proof, unlink retried separately | |

---

## Email ausente (contas só Strava)

| Option | Description | Selected |
|--------|-------------|----------|
| Mantém Google/Strava como alternativa só nesse caso | OAuth buttons shown only when no email is on file | ✓ |
| Erro genérico pedindo pra entrar em contato | No fallback, just a generic error + support pointer | |
| Deixa comigo pra investigar | Claude confirms during research whether this case is even possible | |

**User's choice:** Keep Google/Strava as a fallback specifically for the no-email case.
**Notes:** Flagged in CONTEXT.md as needing research-time confirmation of how common/possible this
case actually is in cara-cracha's user records.

---

## Fallback se o ZeptoMail falhar

| Option | Description | Selected |
|--------|-------------|----------|
| Erro genérico + botão "tentar novamente" (recomendado) | No OAuth fallback on send failure | ✓ |
| Cai de volta pro OAuth como emergência | OAuth buttons behind an "or try another way" link | |

**User's choice:** Generic error + retry button. No OAuth fallback for transient send failures
(distinct from the no-email-on-file case above, which does get the OAuth fallback).

---

## Gatilho do envio do código

| Option | Description | Selected |
|--------|-------------|----------|
| Automático (recomendado) | Code sent the instant the modal enters reauth step | ✓ |
| Botão explícito "Enviar código por email" | User must confirm send before the code input appears | |

**User's choice:** Automatic send on entering the reauth step.

---

## Formato e expiração do código

| Option | Description | Selected |
|--------|-------------|----------|
| Padrão (6 dígitos / 10min / 60s) | Standard OTP convention | ✓ |
| Quero especificar diferente | Custom numbers | |

**User's choice:** Standard — 6 digits, 10-minute validity, 60-second resend cooldown.

---

## Claude's Discretion

- Exact i18n copy/keys for the new code-input step
- Exact hook/mutation shape for send-code/verify-code (mirror existing `unlinkMutation` pattern)
- 6-box vs. single masked input for the OTP field

## Deferred Ideas

- General "verify/update my email" settings feature — out of scope, this phase only uses
  whatever email is already on file.
- Extending email-reauth to gate other sensitive actions beyond WhatsApp unlink — no other action
  currently needs reauth; future phase if that need arises.
