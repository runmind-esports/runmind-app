'use client'

import { useEffect, useState } from 'react'
import { Tag, Check, Loader2, X } from 'lucide-react'
import { usePromoCode } from '../hooks/usePromoCode'
import { PromoCodeValidation } from '../types/promoCode.types'

interface PromoCodeInputProps {
  /** Plan tier ("pro" | "premium") to gate against — omit to skip tier checks (e.g. at onboarding). */
  tier?: string
  /** 'validate' previews only (Plans screen); 'pending' persists the code to the account (onboarding). */
  mode?: 'validate' | 'pending'
  /** Called with the validated code string, or null when cleared/invalid. */
  onApplied?: (code: string | null) => void
  className?: string
}

function formatDiscount(result: PromoCodeValidation): string {
  const amount =
    result.discountType === 'percent'
      ? `${result.discountValue}%`
      : `R$ ${(result.discountValue / 100).toFixed(2).replace('.', ',')}`
  return `Código válido! ${amount} de desconto garantido em qualquer plano pago`
}

export function PromoCodeInput({ tier, mode = 'validate', onApplied, className }: PromoCodeInputProps) {
  const [expanded, setExpanded] = useState(false)
  const { code, onChangeCode, result, isValidating, error, reset } = usePromoCode({ tier, mode })

  useEffect(() => {
    onApplied?.(result?.valid ? result.code : null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result])

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className={`flex items-center gap-2 px-4 py-2.5 rounded-full border border-dashed border-accent/40 bg-accent/5 text-xs font-bold text-accent hover:bg-accent/10 hover:border-accent/60 transition-colors ${className ?? ''}`}
      >
        <Tag className="w-3.5 h-3.5" />
        Tenho um código promocional
      </button>
    )
  }

  return (
    <div className={`p-4 rounded-2xl border border-border bg-background ${className ?? ''}`}>
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            value={code}
            onChange={(e) => onChangeCode(e.target.value.toUpperCase())}
            placeholder="Código promocional"
            className="w-full px-3 py-2 rounded-full bg-background-tertiary text-foreground text-xs font-bold tracking-wide placeholder:text-foreground-muted placeholder:font-normal focus:outline-none focus:ring-1 focus:ring-accent"
          />
          {isValidating && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 animate-spin text-foreground-muted" />
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setExpanded(false)
            reset()
          }}
          className="p-2 rounded-full text-foreground-muted hover:text-foreground hover:bg-background-tertiary transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {result?.valid && (
        <p className="flex items-center gap-1.5 mt-2 text-xs font-bold text-accent">
          <Check className="w-3.5 h-3.5" />
          {formatDiscount(result)}
        </p>
      )}
      {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
    </div>
  )
}
