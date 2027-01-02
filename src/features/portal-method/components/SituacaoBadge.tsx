import { cn } from '@/lib/utils'
import type { SituacaoParam } from '../types/method.types'

interface SituacaoBadgeProps {
  situacao: SituacaoParam
  pendencia?: string
  className?: string
}

const STYLES: Record<SituacaoParam, string> = {
  definido: 'bg-accent/10 text-accent',
  pendente: 'bg-amber-500/15 text-amber-400',
  proposta: 'bg-sky-500/15 text-sky-400',
  metodo: 'bg-violet-500/15 text-violet-300',
}

function label(situacao: SituacaoParam, pendencia?: string): string {
  if (situacao === 'pendente') return pendencia ? `Pendente ${pendencia}` : 'Pendente'
  if (situacao === 'proposta') return 'Proposta'
  if (situacao === 'metodo') return 'Método'
  return 'Definido'
}

export function SituacaoBadge({ situacao, pendencia, className }: SituacaoBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold',
        STYLES[situacao] ?? STYLES.metodo,
        className
      )}
    >
      {label(situacao, pendencia)}
    </span>
  )
}

export function PendenciaBadge({ codigo }: { codigo: string }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-400">
      {codigo}
    </span>
  )
}
