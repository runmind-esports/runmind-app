import { portalApiClient } from '@/shared/lib/apiClient'
import type { CreatePromoCodeInput, PromoCodeAdmin } from '../types/promo-code-admin.types'

export const promoCodeAdminApi = {
  async list(): Promise<PromoCodeAdmin[]> {
    const { data } = await portalApiClient.get<{ promoCodes: PromoCodeAdmin[] }>(
      '/api/v1/admin/promo-codes'
    )
    return data.promoCodes
  },

  async create(input: CreatePromoCodeInput): Promise<PromoCodeAdmin> {
    const { data } = await portalApiClient.post<PromoCodeAdmin>('/api/v1/admin/promo-codes', input)
    return data
  },

  async deactivate(id: string, stripePromotionCodeId: string): Promise<void> {
    await portalApiClient.patch(`/api/v1/admin/promo-codes/${id}/deactivate`, {
      stripePromotionCodeId,
    })
  },
}
