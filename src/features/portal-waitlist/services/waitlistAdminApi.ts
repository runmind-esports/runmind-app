import { portalApiClient } from '@/shared/lib/apiClient'
import type { WaitlistEntry } from '../types/waitlist-entry.types'

export const waitlistAdminApi = {
  async list(): Promise<WaitlistEntry[]> {
    const { data } = await portalApiClient.get<{ entries: WaitlistEntry[] }>('/api/v1/admin/waitlist')
    return data.entries
  },
}
