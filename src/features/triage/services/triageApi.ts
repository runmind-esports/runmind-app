import { runmidApiClient } from '@/shared/lib/apiClient'
import type { TriageCase } from '../types/triage.types'

export const triageApi = {
  /**
   * Corredor self-report of a clinical signal (pain/injury) — corredorId
   * is taken from the JWT, never sent by the client. A red-flag signal
   * comes back with status "restrito" (training blocked pending the
   * responsible technician's review); anything else comes back
   * "aguardando_laudo" and the Kili already applied an automatic,
   * temporary relief to the next few calendar days.
   * POST /api/v1/corredor/triage
   */
  reportSinal: async (sinal: string): Promise<TriageCase> => {
    const { data } = await runmidApiClient.post<TriageCase>('/api/v1/corredor/triage', { sinal })
    return data
  },
}
