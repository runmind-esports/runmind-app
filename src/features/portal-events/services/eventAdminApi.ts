import { portalApiClient } from '@/shared/lib/apiClient'
import type { EventAdmin, EventFormInput } from '../types/event-admin.types'

export const eventAdminApi = {
  async list(): Promise<EventAdmin[]> {
    const { data } = await portalApiClient.get<{ events: EventAdmin[] }>('/api/v1/admin/events')
    return data.events
  },

  async create(input: EventFormInput): Promise<EventAdmin> {
    const { data } = await portalApiClient.post<EventAdmin>('/api/v1/admin/events', input)
    return data
  },

  async update(id: string, input: EventFormInput): Promise<EventAdmin> {
    const { data } = await portalApiClient.put<EventAdmin>(`/api/v1/admin/events/${id}`, input)
    return data
  },

  async remove(id: string): Promise<void> {
    await portalApiClient.delete(`/api/v1/admin/events/${id}`)
  },
}
