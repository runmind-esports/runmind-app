import { portalApiClient } from '@/shared/lib/apiClient'
import type {
  CreatePortalAccountInput,
  PortalAccount,
  UpdatePortalAccountInput,
} from '../types/portal-account.types'

export const portalAccountsApi = {
  async list(): Promise<PortalAccount[]> {
    const { data } = await portalApiClient.get<{ users: PortalAccount[] }>('/api/v1/admin/portal-users')
    return data.users
  },

  async create(input: CreatePortalAccountInput): Promise<PortalAccount> {
    const { data } = await portalApiClient.post<PortalAccount>('/api/v1/admin/portal-users', input)
    return data
  },

  async update({ id, ...body }: UpdatePortalAccountInput): Promise<PortalAccount> {
    const { data } = await portalApiClient.put<PortalAccount>(`/api/v1/admin/portal-users/${id}`, body)
    return data
  },

  async remove(id: string): Promise<void> {
    await portalApiClient.delete(`/api/v1/admin/portal-users/${id}`)
  },
}
