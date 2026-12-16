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

/**
 * DELETE /api/v1/whatsapp/device takes no meaningful request body (see
 * `.planning/fixes/whatsapp-unlink-reauth-redesign.md`). The former
 * credential-bearing payload shape has been removed entirely — re-auth
 * proof now lives in the JWT's `login_at` claim, not a request body field.
 */

/**
 * Typed error codes surfaced by the whatsapp-device endpoints this
 * frontend actually calls (GET status, DELETE unlink, and -- as of Phase
 * 22 -- POST unlink/send-code, POST unlink/verify-code).
 *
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
 * This name matches runmid-api's actually-shipped sentinel code (see
 * internal/whatsappdevice/adapters/handler.go). The send-otp/verify-otp
 * sentinel codes (`RATE_LIMITED`, `DEVICE_ALREADY_LINKED`, `INVALID_OTP`)
 * were removed along with the OTP-based linking UI -- linking now goes
 * through whatsapp-cta's wa.me/QR flow instead. See
 * `.planning/fixes/device-link-uses-wame-flow.md`.
 *
 * DRAFT (Phase 22, 22-CONTEXT.md D-22-7): `INVALID_CODE`, `EMAIL_SEND_FAILED`,
 * and `RATE_LIMITED` are new-phase literals for the email-OTP unlink-reauth
 * flow (`POST /unlink/send-code`, `POST /unlink/verify-code`). These names
 * are NOT yet confirmed against runmid-api's actual shipped sentinel codes
 * for this feature -- they must be reconciled before/during execution of
 * runmid-api's companion phase, the exact same category of mismatch that
 * already happened once in this codebase (Phase 21's
 * `INVALID_CODE`/`WRONG_PASSWORD` -> `INVALID_OTP`/`INVALID_PASSWORD`; see
 * STATE.md's Phase 21 decisions log).
 */
export type WhatsAppDeviceErrorCode =
  | 'REAUTH_REQUIRED'
  | 'INVALID_CODE'
  | 'EMAIL_SEND_FAILED'
  | 'RATE_LIMITED'
  | null
