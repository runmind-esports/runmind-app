/**
 * Typed error codes surfaced by DELETE /api/v1/users/me.
 *
 * - REAUTH_REQUIRED: 401, body `{"error":"re-authentication required","code":"REAUTH_REQUIRED"}`.
 *   Same freshness gate already shipped for WhatsApp device unlink (see
 *   src/features/whatsapp-device) -- the current JWT wasn't minted by a
 *   real, recent (< 5 min) interactive Google/Strava login. The caller
 *   must redirect through a fresh OAuth login and retry.
 * - null: any other/network/generic error.
 */
export type AccountErrorCode = 'REAUTH_REQUIRED' | null
