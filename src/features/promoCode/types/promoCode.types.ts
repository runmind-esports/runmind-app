export type DiscountType = 'percent' | 'fixed'
export type CouponDuration = 'once' | 'repeating' | 'forever'

export interface PromoCodeValidation {
  valid: boolean
  code: string
  description?: string
  discountType: DiscountType
  discountValue: number
  duration: CouponDuration
}

export interface ApiErrorResponse {
  error: string
  code?: string
}
