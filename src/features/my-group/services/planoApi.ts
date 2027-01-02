import { runmidApiClient } from '@/shared/lib/apiClient'
import type { CheckinRequest, CheckinResponse, PlanoDadosRequest, PlanoResponse } from '../types/plano.types'

export const planoApi = {
  /**
   * The runner's individual plan. Creates it on first call when the data
   * is complete and closes finished weeks before answering. Resolves null
   * on 404 (endpoint/plan not available), so /group keeps working with the
   * group calendar alone.
   * GET /api/v1/corredor/plano
   */
  getPlano: async (): Promise<PlanoResponse | null> => {
    try {
      const { data } = await runmidApiClient.get<PlanoResponse>('/api/v1/corredor/plano')
      return data
    } catch (error) {
      const err = error as { response?: { status?: number } }
      if (err?.response?.status === 404) return null
      throw error
    }
  },

  /**
   * Calculator data onboarding didn't collect. Only sent fields change.
   * PUT /api/v1/corredor/plano/dados
   */
  updateDados: async (dados: PlanoDadosRequest): Promise<PlanoResponse> => {
    const { data } = await runmidApiClient.put<PlanoResponse>('/api/v1/corredor/plano/dados', dados)
    return data
  },

  /**
   * Weekly check-in. Opens a clinical triage case on an alarm sign or pain
   * at/above the method's limit.
   * POST /api/v1/corredor/plano/checkin
   */
  checkin: async (request: CheckinRequest): Promise<CheckinResponse> => {
    const { data } = await runmidApiClient.post<CheckinResponse>('/api/v1/corredor/plano/checkin', request)
    return data
  },
}
