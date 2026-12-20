'use client'

import { useRouter } from 'next/navigation'
import { CheckCircle2, Clock } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Shimmer } from '@/components/ui/shimmer'
import type { Grupo } from '../types/trainer.types'

const NIVEL_LABELS: Record<string, string> = {
  inicio: 'Início ou retorno',
  base: 'Base consistente',
  estruturado: 'Treino estruturado',
}

interface GroupCardProps {
  grupo: Grupo
  // Carried over from the dashboard's own ?corredorId= (set when Joelson
  // arrives here from a failed-classification exceptions queue item) so
  // GroupDetailPage can pre-fill the assign-manual form for whichever
  // group he picks.
  pendingCorredorId?: string | null
}

// GroupCard — Dashboard grid card (FR1.2/AC1.1.3). Status is never shown
// by color alone: an icon + text label accompanies it (design-system
// accessibility requirement, interaction-spec.md).
export function GroupCard({ grupo, pendingCorredorId }: GroupCardProps) {
  const router = useRouter()
  const aprovado = grupo.status === 'aprovado'
  const href = pendingCorredorId
    ? `/portal/trainer/groups/${grupo.id}?corredorId=${encodeURIComponent(pendingCorredorId)}`
    : `/portal/trainer/groups/${grupo.id}`

  return (
    <Card
      role="button"
      tabIndex={0}
      onClick={() => router.push(href)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          router.push(href)
        }
      }}
      className="cursor-pointer transition-colors hover:bg-background-tertiary focus:outline-none focus:ring-2 focus:ring-accent"
    >
      <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-1">{grupo.distancia}</p>
      <h3 className="font-display font-bold text-sm text-foreground mb-3">{NIVEL_LABELS[grupo.nivel] ?? grupo.nivel}</h3>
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
    </Card>
  )
}

export function GroupCardSkeleton() {
  return (
    <Card>
      <Shimmer className="h-3 w-12 mb-2" />
      <Shimmer className="h-4 w-28 mb-4" />
      <Shimmer className="h-6 w-20 rounded-full" />
    </Card>
  )
}
