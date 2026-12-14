/**
 * DeviceStatus — normalized shape consumed by the hook/UI layer.
 *
 * NOTE (deviation from this phase's original draft, per 21-CONTEXT.md
 * D-21-8): runmid-api's shipped `domain.Device` (see runmid-api
 * internal/whatsappdevice/domain/device.go, committed 2026-12-14) returns
 * a snake_case wire body (`user_id`, `phone`, `tenant_slug`, `linked_at`,
 * `unlinked_at`, `init_token_consumed`) — not the flat `{phone, linkedAt}`
 * shape this file exposes. The service layer
 * (`services/whatsappDeviceApi.ts`) maps the raw wire response onto this
 * clean `DeviceStatus` so every consumer above the HTTP boundary only
 * ever sees `phone`/`linkedAt`.
 */
export interface DeviceStatus {
  /** Linked phone number, as returned by chat-agent via runmid-api */
  phone: string
  /** ISO 8601 timestamp of when the device was linked */
  linkedAt: string
}

/** Body for POST /api/v1/whatsapp/device/send-otp */
export interface SendOtpPayload {
  phone: string
}

/** Body for POST /api/v1/whatsapp/device/verify-otp */
export interface VerifyOtpPayload {
  phone: string
  code: string
}

/** Body for DELETE /api/v1/whatsapp/device */
export interface UnlinkPayload {
  password: string
}

/**
 * Typed error codes surfaced by the 4 whatsapp-device endpoints.
 *
 * - RATE_LIMITED: 429 from POST .../send-otp (backend OTP rate limit).
 * - DEVICE_ALREADY_LINKED: 409 from POST .../send-otp OR POST
 *   .../verify-otp (user already has an active device; must unlink
 *   before re-linking, D-21-3).
 * - INVALID_CODE: 401 from POST .../verify-otp (wrong/expired/used code).
 * - WRONG_PASSWORD: 401 from DELETE (wrong re-auth password; D-P6-5 —
 *   the backend guarantees the device is never unlinked when this fires).
 * - null: any other/network/generic error.
 *
 * KNOWN CROSS-REPO DIVERGENCE (flagged 2026-12-14, not yet reconciled):
 * runmid-api's actually-shipped sentinel codes (see
 * internal/whatsappdevice/domain/errors.go, committed as of this writing)
 * are named `INVALID_OTP` and `INVALID_PASSWORD`, NOT `INVALID_CODE` /
 * `WRONG_PASSWORD` as used here. This file intentionally keeps the
 * original draft names from 21-CONTEXT.md D-21-7 because Plan 21-02
 * (already authored) hardcodes literal comparisons against
 * `'INVALID_CODE'` / `'WRONG_PASSWORD'` — renaming here would silently
 * break those comparisons without any corresponding fix in 21-02/21-03.
 * Net effect until reconciled: a real 401 INVALID_OTP / INVALID_PASSWORD
 * response will fall through to `null` (generic error message) instead
 * of the specific error copy. Track as a required one-line fix (rename
 * these 2 literals + the matching extractErrorCode checks in this file's
 * sibling hook, plus 21-02/21-03's consumers) once runmid-api Phase 6's
 * handler.go ships and end-to-end smoke testing begins.
 */
export type WhatsAppDeviceErrorCode =
  | 'RATE_LIMITED'
  | 'DEVICE_ALREADY_LINKED'
  | 'INVALID_CODE'
  | 'WRONG_PASSWORD'
  | null
