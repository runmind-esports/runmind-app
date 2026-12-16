import { AxiosError } from 'axios'
import { runmidApiClient } from '@/shared/lib/apiClient'
import { DeviceStatus } from '../types/whatsapp-device.types'

/**
 * WhatsApp device service. Wraps runmid-api's Phase 6 device-proxy
 * endpoints (/api/v1/whatsapp/device*) -- currently just GET (status) and
 * DELETE (unlink). The send-otp/verify-otp endpoints still exist on
 * runmid-api (dormant, unused) but this module no longer calls them --
 * linking now goes through whatsapp-cta's wa.me/QR flow instead, since the
 * production WABA isn't yet eligible for Meta Authentication-category
 * templates. See `.planning/fixes/device-link-uses-wame-flow.md`.
 *
 * Exact path/payload shapes per 21-CONTEXT.md D-21-7/D-21-8, cross-checked
 * against runmid-api's shipped internal/whatsappdevice/{domain,ports}
 * (06-01-PLAN.md, committed 2026-12-14). One confirmed divergence from the
 * original draft: the GET response body is snake_case (`user_id`, `phone`,
 * `tenant_slug`, `linked_at`, `unlinked_at`, `init_token_consumed`), not
 * the flat `{phone, linkedAt}` shape originally sketched -- this module
 * maps the raw wire response onto the clean `DeviceStatus` type so
 * everything above this file only ever sees `phone`/`linkedAt`.
 *
 * Auth is handled transparently by runmidApiClient (Bearer JWT injected
 * via request interceptor, 401 -> refresh-token flow via response
 * interceptor) -- this service must never use the chat-agent HTTP client.
 */

/**
 * Raw wire shape returned by GET /device. Mirrors runmid-api's
 * domain.Device JSON tags 1:1 (which itself mirrors chat-agent's
 * bindingDTO). Not exported -- internal mapping detail only.
 */
interface DeviceWireResponse {
  user_id: string
  phone: string
  tenant_slug: string
  linked_at: string
  unlinked_at?: string | null
  init_token_consumed?: string
}

function toDeviceStatus(data: DeviceWireResponse): DeviceStatus {
  return {
    phone: data.phone,
    linkedAt: data.linked_at,
  }
}

export const whatsappDeviceApi = {
  /**
   * Fetch the current linked device, or null if none is linked (404).
   * Rethrows every other error unchanged so useQuery can surface it.
   */
  async getDevice(): Promise<DeviceStatus | null> {
    try {
      const response = await runmidApiClient.get<DeviceWireResponse>(
        '/api/v1/whatsapp/device'
      )
      return toDeviceStatus(response.data)
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 404) {
        return null
      }
      throw error
    }
  },

  /**
   * Unlink the current device. Gated by backend re-auth freshness, not a
   * request body -- no credentials, no payload. Takes no arguments; sends
   * no body. If the caller's JWT was not minted by a real, recent (< 5 min)
   * interactive Google/Strava login, the backend returns
   * `401 {"error":"re-authentication required","code":"REAUTH_REQUIRED"}`
   * without unlinking anything. The hook (`useWhatsAppDevice`) handles
   * that by sending the user through a fresh OAuth login and retrying.
   * See `.planning/fixes/whatsapp-unlink-reauth-redesign.md`.
   */
  async unlink(): Promise<void> {
    await runmidApiClient.delete('/api/v1/whatsapp/device')
  },

  /**
   * Triggers a ZeptoMail send of a 6-digit email code for unlink re-auth.
   * No request body -- the destination email comes from the authenticated
   * user's own record server-side. Called automatically the moment the
   * unlink modal enters its `REAUTH_REQUIRED` step (per D-22-3), and again
   * on a manual "Reenviar código" click.
   *
   * DRAFT endpoint path (Phase 22, 22-CONTEXT.md D-22-7) -- runmid-api's
   * companion phase had not shipped this route as of planning time;
   * reconcile against the actual shipped path before/during execution,
   * same precedent as Phase 21's error-code reconciliation.
   */
  async sendUnlinkCode(): Promise<void> {
    await runmidApiClient.post('/api/v1/whatsapp/device/unlink/send-code')
  },

  /**
   * Verifies the 6-digit email code and unlinks the device in a single
   * backend call (per D-22-2 -- no separate verify-then-unlink round
   * trip). On success, behaves identically to `unlink()` from the
   * caller's perspective.
   *
   * DRAFT endpoint path (Phase 22, 22-CONTEXT.md D-22-7) -- same
   * reconciliation caveat as `sendUnlinkCode()` above.
   */
  async verifyUnlinkCode(code: string): Promise<void> {
    await runmidApiClient.post('/api/v1/whatsapp/device/unlink/verify-code', { code })
  },
}
