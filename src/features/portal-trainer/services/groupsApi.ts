import { portalApiClient } from '@/shared/lib/apiClient'
import type { Grupo, GroupDetail, AtribuicaoManual } from '../types/trainer.types'

export const groupsApi = {
  async listGroups(): Promise<Grupo[]> {
    const { data } = await portalApiClient.get<{ groups: Grupo[] }>('/api/v1/trainer/groups')
    return data.groups
  },

  async getGroupDetail(id: string): Promise<GroupDetail> {
    const { data } = await portalApiClient.get<GroupDetail>(`/api/v1/trainer/groups/${id}`)
    return data
  },

  async updatePlan(id: string, planoBase: string): Promise<Grupo> {
    const { data } = await portalApiClient.put<Grupo>(`/api/v1/trainer/groups/${id}/plan`, { planoBase })
    return data
  },

  async assignManual(grupoId: string, corredorId: string): Promise<AtribuicaoManual> {
    const { data } = await portalApiClient.post<AtribuicaoManual>(`/api/v1/trainer/groups/${grupoId}/assign-manual`, { corredorId })
    return data
  },
}
