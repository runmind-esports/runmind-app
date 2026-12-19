'use client'

import { useState } from 'react'
import { Shimmer } from '@/components/ui/shimmer'
import { useTriageCases } from '../hooks/useTriageCases'
import { TriageCaseModal } from './TriageCaseModal'
import type { TriageCase, TriageStatus } from '../types/trainer.types'

const STATUS_LABELS: Record<TriageStatus, string> = {
  aguardando_laudo: 'Aguardando laudo',
  liberado: 'Liberado',
  restrito: 'Restrito',
}

// TriagePage — Tela 3 (mockups.md). Implementa FR4, FR4.1-FR4.3 (US1.4,
// AC1.4.1-AC1.4.4). O disclaimer fica no TriageCaseModal (sempre visível
// ao abrir um caso), não nesta lista.
export function TriagePage() {
  const [selected, setSelected] = useState<TriageCase | null>(null)
  const { cases, isLoading, isError, errorMessage, refetch, updateCase, isUpdatingCase, updateCaseError } = useTriageCases()

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-bold text-xl text-foreground mb-1">Triagem de Segurança</h1>
        <p className="text-sm text-foreground-muted">Sinais clínicos reportados por corredores (lesão, pós-cirurgia, etc).</p>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <Shimmer key={i} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      ) : isError ? (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-red-500/10 text-red-400 text-sm">
          <span>{errorMessage}</span>
          <button
            onClick={() => refetch()}
            className="shrink-0 px-3 py-1.5 rounded-full bg-background-tertiary text-foreground text-xs font-bold hover:bg-background-tertiary/80 transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      ) : cases.length === 0 ? (
        <p className="text-sm text-foreground-muted py-8 text-center">Nenhum sinal clínico reportado no momento.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="triage-case-table">
            <thead>
              <tr className="text-left text-[11px] font-bold uppercase tracking-wide text-foreground-muted border-b border-border">
                <th scope="col" className="py-2 pr-4">Corredor</th>
                <th scope="col" className="py-2 pr-4">Sinal</th>
                <th scope="col" className="py-2 pr-4">Status</th>
                <th scope="col" className="py-2">Ação</th>
              </tr>
            </thead>
            <tbody>
              {cases.map((c) => (
                <tr key={c.id} className="border-b border-border last:border-b-0">
                  <td className="py-3 pr-4 font-semibold text-foreground">{c.corredorId}</td>
                  <td className="py-3 pr-4 text-foreground-muted">{c.sinal}</td>
                  <td className="py-3 pr-4 text-foreground-muted">{STATUS_LABELS[c.status]}</td>
                  <td className="py-3">
                    <button
                      onClick={() => setSelected(c)}
                      className="text-xs font-bold text-accent hover:opacity-80 transition-opacity"
                    >
                      Abrir caso
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <TriageCaseModal
        isOpen={selected !== null}
        triageCase={selected}
        isSubmitting={isUpdatingCase}
        errorMessage={updateCaseError}
        onSubmit={(input) => {
          if (!selected) return
          updateCase({ id: selected.id, input }, { onSuccess: () => setSelected(null) })
        }}
        onClose={() => setSelected(null)}
      />
    </div>
  )
}
