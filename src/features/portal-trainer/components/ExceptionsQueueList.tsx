'use client'

import { useRouter } from 'next/navigation'
import { AlertTriangle, AlertCircle, Info, ArrowUpRight, RotateCcw } from 'lucide-react'
import { Shimmer } from '@/components/ui/shimmer'
import type { ExceptionItem } from '../types/trainer.types'

const URGENCIA_META = {
  alta: { label: 'Alta', icon: AlertTriangle, className: 'text-red-500 bg-red-500/10' },
  media: { label: 'Média', icon: AlertCircle, className: 'text-yellow-500 bg-yellow-500/10' },
  baixa: { label: 'Baixa', icon: Info, className: 'text-foreground-muted bg-background-tertiary' },
} as const

const ORIGEM_LABELS: Record<string, string> = {
  classificacao: 'Classificação',
  plano: 'Plano-base',
  triagem: 'Triagem clínica',
}

interface ExceptionsQueueListProps {
  items: ExceptionItem[]
  isLoading?: boolean
  isError?: boolean
  errorMessage?: string | null
  onRetry?: () => void
  emptyMessage?: string
}

// ExceptionsQueueList — Tela 4 (mockups.md) and reused, filtered by
// grupoId, inside GroupDetailPage's "Casos deste grupo" tab. FR5.1: cada
// item indica a urgência e abre o caso diretamente na tela de origem.
export function ExceptionsQueueList({
  items,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  emptyMessage = 'Nenhuma exceção pendente — tudo em dia.',
}: ExceptionsQueueListProps) {
  const router = useRouter()

  const openAtOrigin = (item: ExceptionItem) => {
    if (item.origem === 'plano' && item.grupoId) {
      router.push(`/portal/trainer/groups/${item.grupoId}`)
      return
    }
    if (item.origem === 'classificacao') {
      // A failed classification never has a grupoId (the corredor never
      // made it into one) — referenceId here is the corredorId instead.
      // Send Joelson to the dashboard to pick a group, carrying the
      // corredorId so GroupDetailPage can pre-fill the assign-manual form.
      router.push(`/portal/trainer?corredorId=${encodeURIComponent(item.referenceId)}`)
      return
    }
    if (item.origem === 'triagem') {
      router.push('/portal/trainer/triage')
      return
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Shimmer key={i} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-red-500/10 text-red-400 text-sm">
        <span>{errorMessage ?? 'Erro ao carregar a fila de exceções.'}</span>
        {onRetry && (
          <button
            onClick={onRetry}
            className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-background-tertiary text-foreground text-xs font-bold hover:bg-background-tertiary/80 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Tentar novamente
          </button>
        )}
      </div>
    )
  }

  if (items.length === 0) {
    return <p className="text-sm text-foreground-muted px-1 py-6 text-center">{emptyMessage}</p>
  }

  return (
    <ul className="space-y-2" data-testid="exceptions-queue-list">
      {items.map((item, i) => {
        const meta = URGENCIA_META[item.urgencia]
        const Icon = meta.icon
        return (
          <li key={`${item.origem}-${item.referenceId}-${i}`}>
            <button
              onClick={() => openAtOrigin(item)}
              className="w-full flex items-center justify-between gap-4 px-4 py-3 rounded-xl bg-background-secondary border border-border hover:bg-background-tertiary transition-colors text-left"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className={`shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${meta.className}`}>
                  <Icon className="w-3.5 h-3.5" />
                  {meta.label}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-foreground truncate">{item.descricao}</p>
                  <p className="text-[11px] text-foreground-muted">{ORIGEM_LABELS[item.origem] ?? item.origem}</p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-foreground-muted shrink-0" />
            </button>
          </li>
        )
      })}
    </ul>
  )
}
