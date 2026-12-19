'use client'

import { Bot, Hand } from 'lucide-react'

interface AthleteRowProps {
  corredorId: string
  origem: 'automatico' | 'manual'
  metodo?: string
  criadoEm: string
}

// AthleteRow — estado misto (automático + manual) dentro do mesmo grupo
// (FR2.4/AC1.2.4). Badge nunca só por cor — ícone + texto
// (interaction-spec.md Accessibility).
export function AthleteRow({ corredorId, origem, metodo, criadoEm }: AthleteRowProps) {
  const automatico = origem === 'automatico'

  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-border last:border-b-0">
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground truncate">{corredorId}</p>
        <p className="text-[11px] text-foreground-muted">
          {automatico && metodo ? `Método: ${metodo} · ` : ''}
          {new Date(criadoEm).toLocaleDateString('pt-BR')}
        </p>
      </div>
      <span
        className={
          automatico
            ? 'shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-accent/10 text-accent'
            : 'shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-yellow-500/10 text-yellow-500'
        }
      >
        {automatico ? <Bot className="w-3.5 h-3.5" /> : <Hand className="w-3.5 h-3.5" />}
        {automatico ? 'Automático' : 'Manual'}
      </span>
    </div>
  )
}
