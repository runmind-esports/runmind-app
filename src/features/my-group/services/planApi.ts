import { runmidApiClient } from '@/shared/lib/apiClient'
import type {
  CheckinRequest,
  CheckinResponse,
  PacesResponse,
  PlanDataRequest,
  PlanResponse,
} from '../types/plan.types'

export const planApi = {
  /**
   * The runner's individual plan. Creates it on first call when the data
   * is complete and closes finished weeks before answering. Resolves null
   * on 404 (endpoint/plan not available), so /group keeps working with the
   * group calendar alone.
   * GET /api/v1/runner/plan
   */
  getPlan: async (): Promise<PlanResponse | null> => {
    try {
      const { data } = await runmidApiClient.get<PlanResponse>('/api/v1/runner/plan')
      return data
    } catch (error) {
      const err = error as { response?: { status?: number } }
      if (err?.response?.status === 404) return null
      throw error
    }
  },

  /**
   * Calculator data onboarding didn't collect. Only sent fields change.
   * PUT /api/v1/runner/plan/data
   */
  updateData: async (request: PlanDataRequest): Promise<PlanResponse> => {
    const { data } = await runmidApiClient.put<PlanResponse>('/api/v1/runner/plan/data', request)
    return data
  },

  /**
   * Weekly check-in. Opens a clinical triage case on an alarm sign or pain
   * at/above the method's limit.
   * POST /api/v1/runner/plan/checkin
   */
  checkin: async (request: CheckinRequest): Promise<CheckinResponse> => {
    const { data } = await runmidApiClient.post<CheckinResponse>('/api/v1/runner/plan/checkin', request)
    return data
  },

  /**
   * Pace zones for a 3 km test time ("16:30" or seconds).
   * GET /api/v1/runner/plan/paces?test3km=16:30
   */
  getPaces: async (test3km: string | number): Promise<PacesResponse> => {
    const params = typeof test3km === 'number' ? { test3kmSeconds: test3km } : { test3km }
    const { data } = await runmidApiClient.get<PacesResponse>('/api/v1/runner/plan/paces', { params })
    return data
  },
}
