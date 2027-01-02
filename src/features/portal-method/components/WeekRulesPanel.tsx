import { Lock } from 'lucide-react'
import type { Regra } from '../types/method.types'

interface WeekRulesPanelProps {
  regras: Regra[]
}

// Ajustes da semana — the 14 rules that decide each next week, read-only.
export function WeekRulesPanel({ regras }: WeekRulesPanelProps) {
  const sorted = [...regras].sort((a, b) => a.numero - b.numero)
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
            <li key={r.numero} className="flex gap-4 rounded-2xl bg-background-secondary p-4">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background-tertiary text-xs font-bold text-foreground">
                {r.numero}
              </span>
              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-foreground">{r.situacao}</p>
                <p className="text-sm leading-relaxed text-foreground-muted">{r.decisao}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
