import { runmidApiClient } from '@/shared/lib/apiClient'
import {
  PlansResponse,
  CheckoutResponse,
  PortalResponse,
  TierResponse,
  PixChargeResponse,
  PixChargeStatusResponse,
} from '../types/subscription.types'

export const subscriptionApi = {
  async getPlans(): Promise<PlansResponse> {
    const response = await runmidApiClient.get<PlansResponse>('/api/v1/subscription/plans')
    return response.data
  },

  async checkout(planId: string, promoCode?: string): Promise<CheckoutResponse> {
    const response = await runmidApiClient.post<CheckoutResponse>('/api/v1/subscription/checkout', { planId, promoCode })
    return response.data
  },

  // Pix checkout: unlike checkout() above, this never redirects -- the
  // caller renders the QR/copia-e-cola from the response and polls
  // getPixChargeStatus until the payment confirms or the charge expires.
  async checkoutPix(planId: string): Promise<PixChargeResponse> {
    const response = await runmidApiClient.post<PixChargeResponse>('/api/v1/subscription/checkout/pix', { planId })
    return response.data
  },

  async getPixChargeStatus(txid: string): Promise<PixChargeStatusResponse> {
    const response = await runmidApiClient.get<PixChargeStatusResponse>(`/api/v1/subscription/checkout/pix/${txid}/status`)
    return response.data
  },

  async openPortal(customerId: string): Promise<PortalResponse> {
    const response = await runmidApiClient.post<PortalResponse>('/api/v1/subscription/portal', { customerId })
    return response.data
  },

  async getUserTier(): Promise<TierResponse> {
    const response = await runmidApiClient.get<TierResponse>('/api/v1/subscriptions/user/me/tier')
    return response.data
  },
}
