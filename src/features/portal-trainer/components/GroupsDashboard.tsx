'use client'

import { useSearchParams } from 'next/navigation'
import { UserPlus } from 'lucide-react'
import { useGroups } from '../hooks/useGroups'
import { ExceptionsCounter } from './ExceptionsCounter'
import { GroupCard, GroupCardSkeleton } from './GroupCard'

// GroupsDashboard — Tela 1 (mockups.md): ExceptionsCounter em destaque +
// grid dos 12 GroupCard. Implementa FR1.1, FR1.2 (AC1.1.2, AC1.1.3,
// AC1.1.5 — a parte de erro/retry fica no próprio ExceptionsCounter).
export function GroupsDashboard() {
  const { groups, isLoading } = useGroups()
  const searchParams = useSearchParams()
  const pendingCorredorId = searchParams.get('corredorId')

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-bold text-xl text-foreground mb-1">Dashboard</h1>
        <p className="text-sm text-foreground-muted">Visão geral dos 12 grupos de largada e das pendências do portal.</p>
      </div>

      {pendingCorredorId && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm text-foreground">
          <UserPlus className="h-4 w-4 shrink-0 text-accent" />
          Classificação falhou pro corredor <span className="font-mono font-bold">{pendingCorredorId}</span> — escolha um
          grupo abaixo pra atribuir manualmente.
        </div>
      )}

      <ExceptionsCounter />

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4" data-testid="groups-grid">
        {isLoading
          ? Array.from({ length: 12 }).map((_, i) => <GroupCardSkeleton key={i} />)
          : groups.map((grupo) => <GroupCard key={grupo.id} grupo={grupo} pendingCorredorId={pendingCorredorId} />)}
      </div>
    </div>
  )
}
