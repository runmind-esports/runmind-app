import { runmidApiClient } from '@/shared/lib/apiClient'
import type { SaveProfileRequest, RunnerProfileResponse } from '../types/onboarding.types'

export const onboardingApi = {
  /**
   * Save runner profile (creates or updates)
   * POST /api/v1/training/profile
   */
  saveProfile: async (data: SaveProfileRequest): Promise<RunnerProfileResponse> => {
    const { data: response } = await runmidApiClient.post<RunnerProfileResponse>(
      '/api/v1/training/profile',
      data,
    )
    return response
  },

  /**
   * Download personalized training spreadsheet as XLSX blob
   * GET /api/v1/training/profile/spreadsheet
   */
  downloadSpreadsheet: async (): Promise<Blob> => {
    const { data } = await runmidApiClient.get('/api/v1/training/profile/spreadsheet', {
      responseType: 'blob',
    })
    return data
  },

  /**
   * Check whether the user has completed onboarding (has a saved runner profile).
   * GET /api/v1/training/profile — resolves true on 200, false on 404.
   * Any other error (network failure, 5xx) is rethrown so the caller can fail open
   * instead of wrongly treating a transient error as "needs onboarding."
   */
  hasProfile: async (): Promise<boolean> => {
    try {
      await runmidApiClient.get('/api/v1/training/profile')
      return true
    } catch (error) {
      const err = error as { response?: { status?: number } }
      if (err?.response?.status === 404) {
        return false
      }
      throw error
    }
  },
}
