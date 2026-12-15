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

/**
 * DELETE /api/v1/whatsapp/device takes no meaningful request body (see
 * `.planning/fixes/whatsapp-unlink-reauth-redesign.md`). The former
 * credential-bearing payload shape has been removed entirely — re-auth
 * proof now lives in the JWT's `login_at` claim, not a request body field.
 */

/**
 * Typed error codes surfaced by the 4 whatsapp-device endpoints.
 *
 * - RATE_LIMITED: 429 from POST .../send-otp (backend OTP rate limit).
 * - DEVICE_ALREADY_LINKED: 409 from POST .../send-otp OR POST
 *   .../verify-otp (user already has an active device; must unlink
 *   before re-linking, D-21-3).
 * - INVALID_OTP: 401 from POST .../verify-otp (wrong/expired/used code).
 * - REAUTH_REQUIRED: 401 from DELETE, body
 *   `{"error":"re-authentication required","code":"REAUTH_REQUIRED"}`.
 *   Means the current JWT was not minted by a real, recent (< 5 min)
 *   interactive Google/Strava login -- e.g. it came from the silent
 *   `/api/auth/refresh` flow instead. The caller must redirect the user
 *   through a fresh OAuth login and retry; see
 *   `.planning/fixes/whatsapp-unlink-reauth-redesign.md`. Replaces the
 *   former credential-check error code now that this product has no
 *   credential-based login at all (Google/Strava OAuth only).
 * - null: any other/network/generic error.
 *
 * These names match runmid-api's actually-shipped sentinel codes (see
 * internal/whatsappdevice/adapters/handler.go).
 */
export type WhatsAppDeviceErrorCode =
  | 'RATE_LIMITED'
  | 'DEVICE_ALREADY_LINKED'
  | 'INVALID_OTP'
  | 'REAUTH_REQUIRED'
  | null
