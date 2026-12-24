'use client'

import { useRunPointsStatus } from '../hooks/useRunPointsStatus'

function formatResetTime(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function ConsumptionSection() {
  const { currentPoints, maxPoints, nextResetAt, tier, isLoading, error } = useRunPointsStatus()

  if (isLoading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-24 bg-background-tertiary rounded-2xl" />
        <div className="h-20 bg-background-tertiary rounded-2xl" />
      </div>
    )
  }

  if (error) {
    return (
      <p className="text-red-400 text-sm">
        Erro ao carregar RunPoints. Tente novamente.
      </p>
    )
  }

  const used = Math.max(0, maxPoints - currentPoints)
  const usedPercentage = maxPoints > 0 ? Math.min(100, Math.round((used / maxPoints) * 100)) : 0

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <h2 className="font-display font-bold text-lg text-foreground">Consumo</h2>
        <span className="bg-accent/15 text-accent text-xs px-2 py-0.5 rounded-full capitalize">
          {tier}
        </span>
      </div>

      <div className="p-5 rounded-2xl border border-border space-y-3">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display font-bold text-sm text-foreground">Consumo da sessão</h3>
          <span className="text-sm text-foreground-muted whitespace-nowrap">
            {used} de {maxPoints} RunPoints
          </span>
        </div>
        <div className="h-2 rounded-full bg-background-tertiary overflow-hidden">
          <div
            className="h-full rounded-full bg-accent transition-all"
            style={{ width: `${usedPercentage}%` }}
          />
        </div>
      </div>

      <div className="p-5 rounded-2xl border border-border space-y-1">
        <h3 className="font-display font-bold text-sm text-foreground">Limite reinicia</h3>
        <p className="text-sm text-foreground-muted">{formatResetTime(nextResetAt)}</p>
      </div>
    </div>
  )
}
