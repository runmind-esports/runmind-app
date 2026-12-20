import { runmidApiClient } from '@/shared/lib/apiClient'
import type { MyGroupResponse } from '../types/myGroup.types'

export const myGroupApi = {
  /**
   * Get the authenticated corredor's own classification result and group
   * plano-base. Resolves null on 404 (NOT_CLASSIFIED — not an error, just
   * means classification hasn't produced a result for them yet).
   * GET /api/v1/corredor/grupo
   */
  getMyGroup: async (): Promise<MyGroupResponse | null> => {
    try {
      const { data } = await runmidApiClient.get<MyGroupResponse>('/api/v1/corredor/grupo')
      return data
    } catch (error) {
      const err = error as { response?: { status?: number } }
      if (err?.response?.status === 404) {
        return null
      }
      throw error
    }
  },

  /**
   * Mark one of the corredor's own calendar days as skipped (competitor
   * pattern: "pular treino" — an active decision, distinct from a day
   * that's simply not completed yet). diaIndex is 0=segunda..6=domingo.
   * POST /api/v1/corredor/grupo/dias/skip
   */
  skipDia: async (semana: number, diaIndex: number): Promise<void> => {
    await runmidApiClient.post('/api/v1/corredor/grupo/dias/skip', { semana, diaIndex })
  },
}
