'use client'

import { useEffect } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Shimmer } from '@/components/ui/shimmer'
import { useExemplos } from '../hooks/useMethod'
import { GRUPO_LABELS, formatNumber } from '../utils/format'
import type { Exemplo, Params } from '../types/method.types'

interface ExamplesTabProps {
  draft: Params
}

// Exemplos — fixed example profiles, weekly volume "Hoje (publicada) ×
// Proposta (rascunho)". Runs with the current draft, saved or not.
export function ExamplesTab({ draft }: ExamplesTabProps) {
  const { carregar, exemplos, isLoading, errorMessage } = useExemplos()

  useEffect(() => {
    carregar(draft)
    // Load once when the tab opens; "Atualizar" reruns with later edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-foreground-muted">
          Volume semanal (min) dos perfis de exemplo: hoje (versão publicada) × proposta (rascunho atual).
        </p>
        <button
          type="button"
          onClick={() => carregar(draft)}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 rounded-full bg-background-tertiary px-4 py-2 text-xs font-bold text-foreground hover:bg-background-tertiary/80 disabled:opacity-50"
        >
          {isLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />}
          Atualizar
        </button>
      </div>

      {errorMessage && (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => carregar(draft)}
            className="shrink-0 rounded-full bg-background-tertiary px-3 py-1.5 text-xs font-bold text-foreground"
          >
            Tentar novamente
          </button>
        </div>
      )}

      {isLoading && !exemplos && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Shimmer key={i} className="h-40 w-full rounded-2xl" />
          ))}
        </div>
      )}

      {exemplos && exemplos.length === 0 && (
        <p className="py-8 text-center text-sm text-foreground-muted">Nenhum exemplo disponível.</p>
      )}

      {exemplos && (
        <div className={cn('grid gap-4 md:grid-cols-2', isLoading && 'opacity-60')}>
          {exemplos.map((ex) => (
            <ExemploTable key={ex.nome} exemplo={ex} />
          ))}
        </div>
      )}
    </div>
  )
}

function delta(a: number, b: number): string {
  const d = b - a
  if (d === 0) return '='
  return `${d > 0 ? '+' : ''}${formatNumber(d, 0)}`
}

function ExemploTable({ exemplo }: { exemplo: Exemplo }) {
  const weeks = Math.max(exemplo.atual.length, exemplo.proposta.length, 12)
  return (
    <section className="rounded-2xl bg-background-secondary p-5">
      <p className="font-display text-sm font-bold text-foreground">{exemplo.nome}</p>
      <p className="mb-3 text-xs text-foreground-muted">{GRUPO_LABELS[exemplo.grupo] ?? exemplo.grupo}</p>
      <table className="w-full text-sm">
        <thead>
          <tr className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted">
            <th scope="col" className="py-1.5 text-left">Sem.</th>
            <th scope="col" className="py-1.5 text-right">Hoje (publicada)</th>
            <th scope="col" className="py-1.5 text-right">Proposta (rascunho)</th>
            <th scope="col" className="py-1.5 text-right">Dif.</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {Array.from({ length: weeks }).map((_, i) => {
            const a = exemplo.atual[i]
            const p = exemplo.proposta[i]
            const differs = a !== p
            return (
              <tr key={i} className={cn(differs && 'bg-accent/[0.06]')}>
                <td className="py-1 text-foreground-muted">{i + 1}</td>
                <td className="py-1 text-right text-foreground-muted">{a === undefined ? '—' : formatNumber(a, 0)}</td>
                <td className={cn('py-1 text-right font-semibold', differs ? 'text-accent' : 'text-foreground')}>
                  {p === undefined ? '—' : formatNumber(p, 0)}
                </td>
                <td className="py-1 text-right text-[11px] text-foreground-muted">
                  {a === undefined || p === undefined ? '' : delta(a, p)}
                </td>
              </tr>
            )
          })}
        </tbody>
        <tfoot>
          <tr className="border-t border-border/60 font-bold">
            <td className="pt-2 text-foreground">Total</td>
            <td className="pt-2 text-right text-foreground-muted">{formatNumber(exemplo.totalAtual, 0)}</td>
            <td className="pt-2 text-right text-foreground">{formatNumber(exemplo.totalProposta, 0)}</td>
            <td className="pt-2 text-right text-[11px] text-foreground-muted">{delta(exemplo.totalAtual, exemplo.totalProposta)}</td>
          </tr>
        </tfoot>
      </table>
    </section>
  )
}
