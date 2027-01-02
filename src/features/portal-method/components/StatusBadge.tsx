import { cn } from '@/lib/utils'
import type { ParamStatus } from '../types/method.types'

interface StatusBadgeProps {
  status: ParamStatus
  pendingQuestion?: string
  className?: string
}

const STYLES: Record<ParamStatus, string> = {
  defined: 'bg-accent/10 text-accent',
  pending: 'bg-amber-500/15 text-amber-400',
  proposal: 'bg-sky-500/15 text-sky-400',
  method: 'bg-violet-500/15 text-violet-300',
}

function label(status: ParamStatus, pendingQuestion?: string): string {
  if (status === 'pending') return pendingQuestion ? `Pendente ${pendingQuestion}` : 'Pendente'
  if (status === 'proposal') return 'Proposta'
  if (status === 'method') return 'Método'
  return 'Definido'
}

export function StatusBadge({ status, pendingQuestion, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-bold',
        STYLES[status] ?? STYLES.method,
        className,
      )}
    >
      {label(status, pendingQuestion)}
    </span>
  )
}

export function PendingQuestionBadge({ code }: { code: string }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-400">
      {code}
    </span>
  )
}
