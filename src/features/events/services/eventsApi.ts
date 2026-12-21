import { runmidApiClient } from '@/shared/lib/apiClient'
import type { EventItem } from '../types/event.types'

export const eventsApi = {
  /**
   * List upcoming, published events for the corredor's "Eventos" screen.
   * GET /api/v1/events
   */
  list: async (): Promise<EventItem[]> => {
    const { data } = await runmidApiClient.get<{ events: EventItem[] }>('/api/v1/events')
    return data.events
  },
}
