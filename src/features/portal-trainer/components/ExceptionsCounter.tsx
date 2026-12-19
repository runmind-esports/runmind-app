'use client'

import { Loader2, AlertTriangle, AlertCircle, Info, RotateCcw } from 'lucide-react'
import { Shimmer } from '@/components/ui/shimmer'
import { useExceptionsQueue } from '../hooks/useExceptionsQueue'

const URGENCIA_META = {
  alta: { label: 'Alta', icon: AlertTriangle, className: 'text-red-500' },
  media: { label: 'Média', icon: AlertCircle, className: 'text-yellow-500' },
  baixa: { label: 'Baixa', icon: Info, className: 'text-foreground-muted' },
} as const

// ExceptionsCounter — highlighted count on the Dashboard (FR1.1/AC1.1.2)
// and reused atop the Fila de Exceções screen (FR5.2: same source, same
// total). AC1.1.5 requires a clear error state with a retry action and
// the last known value kept (marked as stale) instead of a blank/zeroed
// counter — useExceptionsQueue's React Query cache gives us the stale
// `summary` for free even while `isError` is true.
export function ExceptionsCounter() {
  const { summary, total, countsByUrgencia, isLoading, isError, isRetrying, errorMessage, refetch } = useExceptionsQueue()

  if (isLoading) {
    return (
      <div
        className="bg-background-secondary border border-border rounded-2xl px-5 py-4 mb-6"
        data-testid="exceptions-counter-loading"
      >
        <Shimmer className="h-4 w-40 mb-3" />
        <div className="flex gap-4">
          <Shimmer className="h-8 w-16" />
          <Shimmer className="h-8 w-16" />
          <Shimmer className="h-8 w-16" />
        </div>
      </div>
    )
  }

  return (
    <div
      className="bg-background-secondary border border-border rounded-2xl px-5 py-4 mb-6"
      aria-live="polite"
      data-testid="exceptions-counter"
    >
      {isError && (
        <div className="flex items-center justify-between gap-3 mb-3 px-3 py-2 rounded-lg bg-red-500/10 text-red-400 text-xs font-semibold">
          <span>{errorMessage ?? 'Erro ao carregar a fila de exceções.'}</span>
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isRetrying}
            data-testid="exceptions-counter-retry"
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background-tertiary text-foreground text-xs font-bold hover:bg-background-tertiary/80 transition-colors disabled:opacity-50"
          >
            {isRetrying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
            Tentar novamente
          </button>
        </div>
      )}

      <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-2">
        Fila de exceções {isError && summary ? '(valor desatualizado)' : ''}
      </p>

      <div className="flex items-center gap-6">
        <div>
          <span className="block font-display font-bold text-2xl text-foreground">{total}</span>
          <span className="text-xs text-foreground-muted">pendentes</span>
        </div>

        {(['alta', 'media', 'baixa'] as const).map((urgencia) => {
          const meta = URGENCIA_META[urgencia]
          const Icon = meta.icon
          const count = countsByUrgencia?.[urgencia] ?? 0
          return (
            <div key={urgencia} className="flex items-center gap-1.5">
              <Icon className={`w-4 h-4 ${meta.className}`} />
              <span className="text-sm font-bold text-foreground">{count}</span>
              <span className="text-xs text-foreground-muted">{meta.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
