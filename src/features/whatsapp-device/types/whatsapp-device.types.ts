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
 * - INVALID_OTP: 401 from POST .../verify-otp (wrong/expired/used code).
 * - INVALID_PASSWORD: 401 from DELETE (wrong re-auth password; D-P6-5 —
 *   the backend guarantees the device is never unlinked when this fires).
 * - null: any other/network/generic error.
 *
 * These names now match runmid-api's actually-shipped sentinel codes
 * (see internal/whatsappdevice/domain/errors.go). The cross-repo naming
 * divergence flagged in 21-01-SUMMARY.md (this phase's original draft
 * names for the OTP/password error codes) has been resolved by a
 * coordinated rename across this type, the sibling hook's
 * `extractErrorCode`, and Plan 21-02/21-03's consumers.
 */
export type WhatsAppDeviceErrorCode =
  | 'RATE_LIMITED'
  | 'DEVICE_ALREADY_LINKED'
  | 'INVALID_OTP'
  | 'INVALID_PASSWORD'
  | null
