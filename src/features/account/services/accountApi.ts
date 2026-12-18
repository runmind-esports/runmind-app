import { runmidApiClient } from '@/shared/lib/apiClient'

/**
 * Account service. Calls runmid-api's user-deletion endpoint for LGPD
 * ("Excluir minha conta" / right to erasure, LGPD art. 16) account
 * closure -- see src/app/data-deletion/page.tsx for the public-facing
 * spec this UI fulfills.
 *
 * NOTE: `DELETE /api/v1/users/me` does not exist on runmid-api yet (no
 * users/account handler is registered there as of 2026-12-18). This
 * frontend is built ahead of the backend against the path/contract that
 * best matches the rest of this API's conventions (REST resource path,
 * same REAUTH_REQUIRED freshness gate as WhatsApp device unlink). Update
 * this path if the backend ships a different one.
 */
export const accountApi = {
  /**
   * Permanently deletes the authenticated user's account. Takes no
   * request body -- identity comes from the Bearer JWT, re-auth freshness
   * is enforced server-side the same way as WhatsApp device unlink. If
   * the JWT isn't fresh, the backend responds `401 REAUTH_REQUIRED`
   * without deleting anything.
   */
  async deleteAccount(): Promise<void> {
    await runmidApiClient.delete('/api/v1/users/me')
  },
}
