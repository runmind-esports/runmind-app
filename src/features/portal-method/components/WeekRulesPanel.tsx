import { Lock } from 'lucide-react'
import type { Rule } from '../types/method.types'

interface WeekRulesPanelProps {
  rules: Rule[]
}

// Week adjustments — the 14 rules that decide each next week, read-only.
export function WeekRulesPanel({ rules }: WeekRulesPanelProps) {
  const sorted = [...rules].sort((a, b) => a.number - b.number)
  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-2xl bg-sky-500/10 px-4 py-3 text-sm text-sky-300">
        <Lock className="mt-0.5 h-4 w-4 shrink-0" />
        <p className="leading-relaxed">
          Ao fechar cada semana, o RunMind aplica estas regras na ordem abaixo, e a primeira que se encaixa decide a
          semana seguinte. A ordem e as regras de segurança são fixas: não dá para mudar aqui. Os limites que elas usam
          (dor, aderência, esforço) ficam na aba Parâmetros.
        </p>
      </div>
      {sorted.length === 0 ? (
        <p className="py-8 text-center text-sm text-foreground-muted">Nenhuma regra cadastrada.</p>
      ) : (
        <ol className="space-y-2">
          {sorted.map((r) => (
            <li key={r.number} className="flex gap-4 rounded-2xl bg-background-secondary p-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background-tertiary text-xs font-bold text-foreground">
                {r.number}
              </span>
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-foreground">{r.situation}</p>
                <p className="text-sm leading-relaxed text-foreground-muted">{r.decision}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
