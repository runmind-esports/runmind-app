'use client'

import { Loader2 } from 'lucide-react'
import type { PromoCodeAdmin } from '../types/promo-code-admin.types'

interface PromoCodesTableProps {
  promoCodes: PromoCodeAdmin[]
  isLoading: boolean
  onDeactivate: (promoCode: PromoCodeAdmin) => void
  deactivatingId?: string
}

function formatDiscount(pc: PromoCodeAdmin): string {
  if (pc.discountType === 'percent') return `${pc.discountValue}%`
  return `R$ ${(pc.discountValue / 100).toFixed(2)}`
}

function formatDuration(pc: PromoCodeAdmin): string {
  if (pc.duration === 'once') return 'Uma cobrança'
  if (pc.duration === 'forever') return 'Enquanto durar o plano'
  return `${pc.durationInMonths ?? '?'} meses`
}

export function PromoCodesTable({ promoCodes, isLoading, onDeactivate, deactivatingId }: PromoCodesTableProps) {
  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center text-foreground-muted text-sm gap-2">
        <Loader2 className="w-4 h-4 animate-spin" />
        Carregando códigos...
      </div>
    )
  }

  if (promoCodes.length === 0) {
    return (
      <div className="p-8 text-center text-foreground-muted text-sm">
        Nenhum código criado ainda.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-background-secondary text-left text-xs text-foreground-muted">
            <th className="px-4 py-3 font-semibold">Código</th>
            <th className="px-4 py-3 font-semibold">Desconto</th>
            <th className="px-4 py-3 font-semibold">Duração</th>
            <th className="px-4 py-3 font-semibold">Planos</th>
            <th className="px-4 py-3 font-semibold">Usos</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold"></th>
          </tr>
        </thead>
        <tbody>
          {promoCodes.map((pc) => (
            <tr key={pc.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3 font-mono font-bold text-foreground">{pc.code}</td>
              <td className="px-4 py-3 text-foreground">{formatDiscount(pc)}</td>
              <td className="px-4 py-3 text-foreground-muted">{formatDuration(pc)}</td>
              <td className="px-4 py-3 text-foreground-muted capitalize">{pc.applicableTiers}</td>
              <td className="px-4 py-3 text-foreground-muted">
                {pc.timesRedeemed}
                {pc.maxRedemptions ? ` / ${pc.maxRedemptions}` : ''}
              </td>
              <td className="px-4 py-3">
                <span
                  className={
                    pc.active
                      ? 'inline-flex px-2 py-0.5 rounded-full text-xs font-bold bg-accent/10 text-accent'
                      : 'inline-flex px-2 py-0.5 rounded-full text-xs font-bold bg-background-tertiary text-foreground-muted'
                  }
                >
                  {pc.active ? 'Ativo' : 'Inativo'}
                </span>
              </td>
              <td className="px-4 py-3 text-right">
                {pc.active && (
                  <button
                    onClick={() => onDeactivate(pc)}
                    disabled={deactivatingId === pc.id}
                    className="text-xs font-bold text-foreground-muted hover:text-red-500 transition-colors disabled:opacity-50"
                  >
                    {deactivatingId === pc.id ? 'Desativando...' : 'Desativar'}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
