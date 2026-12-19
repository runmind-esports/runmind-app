'use client'

import { useState } from 'react'
import { useGroups } from '../hooks/useGroups'
import { useExceptionsQueue } from '../hooks/useExceptionsQueue'
import { ExceptionsQueueList } from './ExceptionsQueueList'
import type { Urgencia } from '../types/trainer.types'

// ExceptionsQueuePage — Tela 4 (mockups.md). Implementa FR5, FR5.1,
// FR5.2 (US1.5, AC1.5.1-AC1.5.4). Filtrável por urgência e grupo
// (AC1.5.1); a contagem total alimenta o destaque do Dashboard a partir
// da mesma fonte (AC1.5.3), já garantido por useExceptionsQueue.
export function ExceptionsQueuePage() {
  const [urgencia, setUrgencia] = useState<Urgencia | ''>('')
  const [grupoId, setGrupoId] = useState('')

  const { groups } = useGroups()
  const { items, total, isLoading, isError, errorMessage, refetch } = useExceptionsQueue({
    urgencia: urgencia || undefined,
    grupoId: grupoId || undefined,
  })

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-bold text-xl text-foreground mb-1">Fila de Exceções</h1>
        <p className="text-sm text-foreground-muted">{total} pendências no total, de classificação, plano-base e triagem clínica.</p>
      </div>

      <div className="flex gap-4 mb-5">
        <div className="space-y-1">
          <label htmlFor="exceptions-filter-urgencia" className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted">
            Urgência
          </label>
          <select
            id="exceptions-filter-urgencia"
            value={urgencia}
            onChange={(e) => setUrgencia(e.target.value as Urgencia | '')}
            className="block px-3 py-2 rounded-lg bg-background-secondary border border-border text-sm text-foreground outline-none focus:border-accent"
          >
            <option value="">Todas</option>
            <option value="alta">Alta</option>
            <option value="media">Média</option>
            <option value="baixa">Baixa</option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="exceptions-filter-grupo" className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted">
            Grupo
          </label>
          <select
            id="exceptions-filter-grupo"
            value={grupoId}
            onChange={(e) => setGrupoId(e.target.value)}
            className="block px-3 py-2 rounded-lg bg-background-secondary border border-border text-sm text-foreground outline-none focus:border-accent"
          >
            <option value="">Todos</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.nivel} · {g.distancia}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ExceptionsQueueList items={items} isLoading={isLoading} isError={isError} errorMessage={errorMessage} onRetry={refetch} />
    </div>
  )
}
