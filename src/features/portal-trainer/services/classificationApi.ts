import { portalApiClient } from '@/shared/lib/apiClient'
import type { Classification } from '../types/trainer.types'

export const classificationApi = {
  async run(corredorId: string, distancia: string, teste3kmSegundos: number): Promise<Classification> {
    const { data } = await portalApiClient.post<Classification>('/api/v1/trainer/classification/run', {
      corredorId,
      distancia,
      teste3kmSegundos,
    })
    return data
  },

  async getByCorredor(corredorId: string): Promise<Classification> {
    const { data } = await portalApiClient.get<Classification>(`/api/v1/trainer/classification/${corredorId}`)
    return data
  },
}
