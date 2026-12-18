'use client'

import { useState } from 'react'
import { usePromoCodesAdmin } from '../hooks/usePromoCodesAdmin'
import { PromoCodesTable } from './PromoCodesTable'
import { CreatePromoCodeModal } from './CreatePromoCodeModal'
import type { PromoCodeAdmin } from '../types/promo-code-admin.types'

export function PromoCodesSection() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { promoCodes, isLoading, create, isCreating, formError, clearFormError, deactivate, deactivatingId } =
    usePromoCodesAdmin()

  const handleClose = () => {
    setIsModalOpen(false)
    clearFormError()
  }

  const handleDeactivate = (promoCode: PromoCodeAdmin) => {
    deactivate({ id: promoCode.id, stripePromotionCodeId: promoCode.stripePromotionCodeId })
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-lg text-foreground mb-1">Códigos promocionais</h2>
          <p className="text-sm text-foreground-muted">Crie e gerencie cupons de desconto para os planos Pro e Premium.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="shrink-0 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90"
        >
          + Novo código
        </button>
      </div>

      <PromoCodesTable
        promoCodes={promoCodes}
        isLoading={isLoading}
        onDeactivate={handleDeactivate}
        deactivatingId={deactivatingId}
      />

      <CreatePromoCodeModal
        isOpen={isModalOpen}
        isSubmitting={isCreating}
        formError={formError}
        onSubmit={(input) => create(input, { onSuccess: () => setIsModalOpen(false) })}
        onClose={handleClose}
      />
    </section>
  )
}
