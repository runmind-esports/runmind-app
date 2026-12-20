'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowUpDown, CheckCircle2, Clock, Users } from 'lucide-react'
import { Shimmer } from '@/components/ui/shimmer'
import { useGroups } from '../hooks/useGroups'
import type { Grupo } from '../types/trainer.types'

const NIVEL_LABELS: Record<string, string> = {
  inicio: 'Início ou retorno',
  base: 'Base consistente',
  estruturado: 'Treino estruturado',
}

type SortKey = 'nivel' | 'distancia' | 'corredoresCount'

// GroupsListPage — the Grupos screen (FR1.2 revisited): a denser,
// sortable table of the same 12 Grupos the Dashboard shows as cards, but
// with the one thing the Dashboard can't surface — how many corredores
// landed in each group — so the trainer can spot an empty or
// overloaded group without opening all 12 one by one.
export function GroupsListPage() {
  const { groups, isLoading, isError, errorMessage, refetch } = useGroups()
  const router = useRouter()
  const [sortKey, setSortKey] = useState<SortKey>('corredoresCount')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const sorted = useMemo(() => {
    const copy = [...groups]
    copy.sort((a, b) => {
      let cmp = 0
      if (sortKey === 'corredoresCount') {
        cmp = (a.corredoresCount ?? 0) - (b.corredoresCount ?? 0)
      } else {
        cmp = String(a[sortKey]).localeCompare(String(b[sortKey]))
      }
      return sortDir === 'asc' ? cmp : -cmp
    })
    return copy
  }, [groups, sortKey, sortDir])

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortKey(key)
    setSortDir(key === 'corredoresCount' ? 'desc' : 'asc')
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display font-bold text-xl text-foreground mb-1">Grupos</h1>
        <p className="text-sm text-foreground-muted">Os 12 grupos de largada, com quantos corredores cada um já tem.</p>
      </div>

      {isError ? (
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-red-500/10 text-red-400 text-sm">
          <span>{errorMessage ?? 'Erro ao carregar os grupos.'}</span>
          <button
            onClick={() => refetch()}
            className="shrink-0 px-3 py-1.5 rounded-full bg-background-tertiary text-foreground text-xs font-bold hover:bg-background-tertiary/80 transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      ) : (
        <div className="bg-background-secondary border border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm" data-testid="groups-table">
              <thead>
                <tr className="border-b border-border text-left">
                  <SortableHeader label="Distância" sortKey="distancia" current={sortKey} dir={sortDir} onClick={toggleSort} />
                  <SortableHeader label="Nível" sortKey="nivel" current={sortKey} dir={sortDir} onClick={toggleSort} />
                  <th className="px-4 py-3 text-[11px] font-bold uppercase tracking-wide text-foreground-muted">Status</th>
                  <SortableHeader label="Corredores" sortKey="corredoresCount" current={sortKey} dir={sortDir} onClick={toggleSort} align="right" />
                </tr>
              </thead>
              <tbody>
                {isLoading
                  ? Array.from({ length: 12 }).map((_, i) => <SkeletonRow key={i} />)
                  : sorted.map((grupo) => (
                      <GroupRow key={grupo.id} grupo={grupo} onClick={() => router.push(`/portal/trainer/groups/${grupo.id}`)} />
                    ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

function SortableHeader({
  label,
  sortKey,
  current,
  dir,
  onClick,
  align = 'left',
}: {
  label: string
  sortKey: SortKey
  current: SortKey
  dir: 'asc' | 'desc'
  onClick: (key: SortKey) => void
  align?: 'left' | 'right'
}) {
  const active = current === sortKey
  return (
    <th className={`px-4 py-3 text-[11px] font-bold uppercase tracking-wide ${align === 'right' ? 'text-right' : 'text-left'}`}>
      <button
        type="button"
        onClick={() => onClick(sortKey)}
        className={`inline-flex items-center gap-1 transition-colors ${active ? 'text-accent' : 'text-foreground-muted hover:text-foreground'}`}
      >
        {label}
        <ArrowUpDown className={`w-3 h-3 ${active ? 'opacity-100' : 'opacity-40'}`} />
      </button>
    </th>
  )
}

function GroupRow({ grupo, onClick }: { grupo: Grupo; onClick: () => void }) {
  const aprovado = grupo.status === 'aprovado'
  const count = grupo.corredoresCount ?? 0

  return (
    <tr
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick()
        }
      }}
      className="border-b border-border last:border-0 cursor-pointer hover:bg-background-tertiary transition-colors focus:outline-none focus:bg-background-tertiary"
    >
      <td className="px-4 py-3 font-bold text-foreground">{grupo.distancia}</td>
      <td className="px-4 py-3 text-foreground-muted">{NIVEL_LABELS[grupo.nivel] ?? grupo.nivel}</td>
      <td className="px-4 py-3">
        <span
          className={
            aprovado
              ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-accent/10 text-accent'
              : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-yellow-500/10 text-yellow-500'
          }
        >
          {aprovado ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Clock className="w-3.5 h-3.5" />}
          {aprovado ? 'Aprovado' : 'Pendente'}
        </span>
      </td>
      <td className="px-4 py-3 text-right">
        <span
          className={`inline-flex items-center gap-1.5 font-bold tabular-nums ${count === 0 ? 'text-foreground-muted' : 'text-foreground'}`}
        >
          <Users className="w-3.5 h-3.5" />
          {count}
        </span>
      </td>
    </tr>
  )
}

function SkeletonRow() {
  return (
    <tr className="border-b border-border last:border-0">
      <td className="px-4 py-3"><Shimmer className="h-4 w-12" /></td>
      <td className="px-4 py-3"><Shimmer className="h-4 w-28" /></td>
      <td className="px-4 py-3"><Shimmer className="h-6 w-20 rounded-full" /></td>
      <td className="px-4 py-3 flex justify-end"><Shimmer className="h-4 w-8" /></td>
    </tr>
  )
}
