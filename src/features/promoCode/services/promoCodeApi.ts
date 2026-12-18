import { runmidApiClient } from '@/shared/lib/apiClient'
import { PromoCodeValidation } from '../types/promoCode.types'

export const promoCodeApi = {
  /** Preview-only — no side effect. tier ("pro" | "premium") narrows applicability. */
  async validate(code: string, tier?: string): Promise<PromoCodeValidation> {
    const response = await runmidApiClient.post<PromoCodeValidation>('/api/v1/promo-codes/validate', { code, tier })
    return response.data
  },

  /** Validates and stores the code as pending on the account (onboarding, before any plan is chosen). */
  async savePending(code: string): Promise<PromoCodeValidation> {
    const response = await runmidApiClient.post<PromoCodeValidation>('/api/v1/promo-codes/pending', { code })
    return response.data
  },
}
