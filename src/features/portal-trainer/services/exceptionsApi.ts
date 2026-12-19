import { portalApiClient } from '@/shared/lib/apiClient'
import type { ExceptionsFiltro, ExceptionsSummary } from '../types/trainer.types'

export const exceptionsApi = {
  async listExceptions(filtro: ExceptionsFiltro = {}): Promise<ExceptionsSummary> {
    const params: Record<string, string> = {}
    if (filtro.urgencia) params.urgencia = filtro.urgencia
    if (filtro.grupoId) params.grupoId = filtro.grupoId

    const { data } = await portalApiClient.get<ExceptionsSummary>('/api/v1/trainer/exceptions', { params })
    return data
  },
}
