import { chatApiClient } from '@/shared/lib/apiClient'
import { RunPointsStatus, RunPointsHistoryDay } from '../types/runPoints.types'

interface ManaStatusResponse {
  currentMana: number
  maxMana: number
  periodType: string
  periodStart: string
  nextResetAt: string
  tier: string
}

interface ManaHistoryResponse {
  days: { date: string; manaCost: number }[]
}

const DAY_LABELS: Record<number, string> = {
  0: 'Dom', 1: 'Seg', 2: 'Ter', 3: 'Qua', 4: 'Qui', 5: 'Sex', 6: 'Sab',
}

export const runPointsApi = {
  async getStatus(): Promise<RunPointsStatus> {
    const response = await chatApiClient.get<ManaStatusResponse>('/api/v1/mana/status')
    const d = response.data
    return {
      currentPoints: d.currentMana,
      maxPoints: d.maxMana,
      periodType: d.periodType,
      periodStart: d.periodStart,
      nextResetAt: d.nextResetAt,
      tier: d.tier,
    }
  },

  // The caller's own daily mana usage — never company-wide totals (that
  // used to be the bug: this previously hit backoffice's admin-only
  // analytics endpoint, with no per-user scoping at all).
  async getHistory(): Promise<RunPointsHistoryDay[]> {
    const response = await chatApiClient.get<ManaHistoryResponse>('/api/v1/mana/history', {
      params: { days: 7 },
    })
    return response.data.days.map((d) => {
      const date = new Date(d.date + 'T00:00:00Z')
      return {
        day: DAY_LABELS[date.getUTCDay()] || d.date,
        used: d.manaCost,
      }
    })
  },
}
