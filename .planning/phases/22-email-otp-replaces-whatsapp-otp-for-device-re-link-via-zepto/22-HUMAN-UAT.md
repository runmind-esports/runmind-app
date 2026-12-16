---
status: partial
phase: 22-email-otp-replaces-whatsapp-otp-for-device-re-link-via-zepto
source: [22-VERIFICATION.md]
started: 2026-12-16T21:25:00Z
updated: 2026-12-16T21:25:00Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. Full end-to-end smoke test of the 6-state email-OTP flow against the real runmid-api endpoints (`POST /api/v1/whatsapp/device/unlink/send-code`, `POST /api/v1/whatsapp/device/unlink/verify-code`) once runmid-api's companion backend phase ships
expected: Code is auto-sent on REAUTH_REQUIRED with `has_email: true`; entering a valid 6-digit code unlinks the device in one call; invalid code shows `errorInvalidCode` and stays on the input step; resend respects the 60s cooldown; `has_email: false` shows the OAuth buttons; a 500/network failure on send or verify shows the generic error banner, never a silent success or an unannounced OAuth fallback.
result: [pending]

### 2. Visual/UX check of the 6 rendered states (auto-sending spinner, code-input with tracking-wide digits, verifying spinner, inline invalid-code error, send-failure banner, OAuth fallback) in a real browser
expected: All states render with correct spacing/contrast per 22-UI-SPEC.md, the modal shell (overlay/card/close button) is visually identical across all steps, and the resend countdown text updates smoothly every second.
result: [pending]

## Summary

total: 2
passed: 0
issues: 0
pending: 2
skipped: 0
blocked: 0

## Gaps
