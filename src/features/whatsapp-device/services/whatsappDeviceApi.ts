import { AxiosError } from 'axios'
import { runmidApiClient } from '@/shared/lib/apiClient'
import { DeviceStatus } from '../types/whatsapp-device.types'

/**
 * WhatsApp device service. Wraps runmid-api's Phase 6 device-proxy
 * endpoints (/api/v1/whatsapp/device*).
 *
 * Exact path/payload shapes per 21-CONTEXT.md D-21-7/D-21-8, cross-checked
 * against runmid-api's shipped internal/whatsappdevice/{domain,ports}
 * (06-01-PLAN.md, committed 2026-12-14). One confirmed divergence from the
 * original draft: the GET / verify-otp response body is snake_case
 * (`user_id`, `phone`, `tenant_slug`, `linked_at`, `unlinked_at`,
 * `init_token_consumed`), not the flat `{phone, linkedAt}` shape
 * originally sketched -- this module maps the raw wire response onto the
 * clean `DeviceStatus` type so everything above this file only ever sees
 * `phone`/`linkedAt`. Re-verify against runmid-api's handler.go once it
 * ships (only domain/ports existed as of this writing, not the HTTP
 * handler) in case the response shape changes again.
 *
 * Auth is handled transparently by runmidApiClient (Bearer JWT injected
 * via request interceptor, 401 -> refresh-token flow via response
 * interceptor) -- this service must never use the chat-agent HTTP client.
 */

/**
 * Raw wire shape returned by GET /device and POST /verify-otp. Mirrors
 * runmid-api's domain.Device JSON tags 1:1 (which itself mirrors
 * chat-agent's bindingDTO). Not exported -- internal mapping detail only.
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
   * Request an OTP code be sent to `phone`. Does not catch errors --
   * 429 RATE_LIMITED / 409 DEVICE_ALREADY_LINKED propagate to the caller
   * so the hook can extract the typed error code.
   */
  async sendOtp(phone: string): Promise<void> {
    await runmidApiClient.post('/api/v1/whatsapp/device/send-otp', { phone })
  },

  /**
   * Submit the OTP code to complete linking. On success, returns the
   * newly-linked device status.
   */
  async verifyOtp(phone: string, code: string): Promise<DeviceStatus> {
    const response = await runmidApiClient.post<DeviceWireResponse>(
      '/api/v1/whatsapp/device/verify-otp',
      { phone, code }
    )
    return toDeviceStatus(response.data)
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
}
