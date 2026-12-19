import { portalApiClient } from '@/shared/lib/apiClient'
import type { TriageCase } from '../types/trainer.types'

export const triageApi = {
  async listCases(): Promise<TriageCase[]> {
    const { data } = await portalApiClient.get<{ cases: TriageCase[] }>('/api/v1/trainer/triage')
    return data.cases
  },

  async getCase(id: string): Promise<TriageCase> {
    const { data } = await portalApiClient.get<TriageCase>(`/api/v1/trainer/triage/${id}`)
    return data
  },

  async registerCase(corredorId: string, sinal: string): Promise<TriageCase> {
    const { data } = await portalApiClient.post<TriageCase>('/api/v1/trainer/triage', { corredorId, sinal })
    return data
  },

  async updateCase(id: string, input: { status?: string; laudoUrl?: string }): Promise<TriageCase> {
    const { data } = await portalApiClient.patch<TriageCase>(`/api/v1/trainer/triage/${id}`, input)
    return data
  },
}
