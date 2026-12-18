'use client'

import { useState, FormEvent } from 'react'
import { Loader2, X } from 'lucide-react'
import type { ApplicableTiers, CouponDuration, CreatePromoCodeInput, DiscountType } from '../types/promo-code-admin.types'

interface CreatePromoCodeModalProps {
  isOpen: boolean
  isSubmitting: boolean
  formError: string | null
  onSubmit: (input: CreatePromoCodeInput) => void
  onClose: () => void
}

export function CreatePromoCodeModal({ isOpen, isSubmitting, formError, onSubmit, onClose }: CreatePromoCodeModalProps) {
  const [code, setCode] = useState('')
  const [description, setDescription] = useState('')
  const [discountType, setDiscountType] = useState<DiscountType>('percent')
  const [discountValue, setDiscountValue] = useState('')
  const [duration, setDuration] = useState<CouponDuration>('once')
  const [durationInMonths, setDurationInMonths] = useState('')
  const [maxRedemptions, setMaxRedemptions] = useState('')
  const [applicableTiers, setApplicableTiers] = useState<ApplicableTiers>('both')

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit({
      code: code.trim().toUpperCase(),
      description: description.trim() || undefined,
      discountType,
      discountValue: Number(discountValue),
      duration,
      durationInMonths: duration === 'repeating' ? Number(durationInMonths) : undefined,
      maxRedemptions: maxRedemptions ? Number(maxRedemptions) : undefined,
      applicableTiers,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-6 overflow-y-auto">
      <div className="relative mx-4 w-full max-w-lg bg-background-secondary rounded-2xl border border-border animate-in zoom-in-95 fade-in duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display font-bold text-lg text-foreground">Novo código promocional</h2>
          <button onClick={onClose} className="text-foreground-muted hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {formError && (
            <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Código</label>
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              required
              placeholder="LAUNCH20"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground font-mono uppercase outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Descrição (opcional)</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="20% de desconto no lançamento"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Tipo de desconto</label>
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value as DiscountType)}
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
              >
                <option value="percent">Percentual</option>
                <option value="fixed">Valor fixo (centavos)</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">
                Valor {discountType === 'percent' ? '(%)' : '(centavos)'}
              </label>
              <input
                type="number"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                required
                min={1}
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Duração</label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value as CouponDuration)}
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
              >
                <option value="once">Uma cobrança</option>
                <option value="repeating">Por N meses</option>
                <option value="forever">Enquanto durar o plano</option>
              </select>
            </div>
            {duration === 'repeating' && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Meses</label>
                <input
                  type="number"
                  value={durationInMonths}
                  onChange={(e) => setDurationInMonths(e.target.value)}
                  required
                  min={1}
                  className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Planos aplicáveis</label>
              <select
                value={applicableTiers}
                onChange={(e) => setApplicableTiers(e.target.value as ApplicableTiers)}
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
              >
                <option value="both">Pro e Premium</option>
                <option value="pro">Só Pro</option>
                <option value="premium">Só Premium</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Limite de usos (opcional)</label>
              <input
                type="number"
                value={maxRedemptions}
                onChange={(e) => setMaxRedemptions(e.target.value)}
                min={1}
                placeholder="Sem limite"
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Criar código
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
