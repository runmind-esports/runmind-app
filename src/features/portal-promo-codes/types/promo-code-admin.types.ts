export type DiscountType = 'percent' | 'fixed'
export type CouponDuration = 'once' | 'repeating' | 'forever'
export type ApplicableTiers = 'pro' | 'premium' | 'both'

export interface PromoCodeAdmin {
  id: string
  code: string
  description?: string
  discountType: DiscountType
  discountValue: number
  duration: CouponDuration
  durationInMonths?: number
  maxRedemptions?: number | null
  timesRedeemed: number
  validFrom?: string | null
  validUntil?: string | null
  applicableTiers: ApplicableTiers
  active: boolean
  stripePromotionCodeId: string
  createdAt: string
}

export interface CreatePromoCodeInput {
  code: string
  description?: string
  discountType: DiscountType
  discountValue: number
  duration: CouponDuration
  durationInMonths?: number
  maxRedemptions?: number
  validFrom?: string
  validUntil?: string
  applicableTiers: ApplicableTiers
}
