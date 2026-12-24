'use client'

import { useState } from 'react'
import { ChevronDown, Lock } from 'lucide-react'
import type { SemanaTreino } from '../types/myGroup.types'
import { findCurrentWeek, todayISODate } from '../utils/currentWeek'
import { WeekDayList } from './WeekDayList'

interface GroupCalendarProps {
  semanas: SemanaTreino[]
}

// A week hasn't started yet (locked) if its first dated day is still in
// the future. Current and past weeks (including a week with no dated
// days yet, which shouldn't happen once personalized) stay unlockable —
// only genuinely upcoming weeks are closed off.
function isWeekLocked(semana: SemanaTreino): boolean {
  const today = todayISODate()
  const firstDated = semana.dias.find((d) => d.data)
  return firstDated?.data ? firstDated.data > today : false
}

export function GroupCalendar({ semanas }: GroupCalendarProps) {
  const ordered = [...semanas].sort((a, b) => a.numero - b.numero)
  const currentWeek = findCurrentWeek(semanas)
  const [expandedWeek, setExpandedWeek] = useState<number | null>(currentWeek?.numero ?? null)

  return (
    <div className="space-y-3">
      {ordered.map((semana) => {
        const locked = isWeekLocked(semana)
        const expanded = !locked && expandedWeek === semana.numero
        const concluidos = semana.dias.filter((d) => d.concluido).length
        const isCurrent = semana.numero === currentWeek?.numero

        return (
          <div key={semana.numero} className="bg-background-secondary rounded-2xl overflow-hidden">
            <button
              type="button"
              disabled={locked}
              onClick={() => setExpandedWeek((prev) => (prev === semana.numero ? null : semana.numero))}
              className={`flex w-full items-center justify-between gap-3 p-5 text-left ${locked ? 'cursor-default' : ''}`}
            >
              <div className="flex items-baseline gap-2">
                <p className={`font-display text-base font-bold ${locked ? 'text-foreground-muted' : 'text-foreground'}`}>
                  Semana {semana.numero}
                </p>
                {isCurrent && (
                  <span className="text-[10px] font-bold uppercase tracking-wide text-accent">Atual</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                {locked ? (
                  <>
                    <span className="text-[11px] font-medium text-foreground-muted">Bloqueada</span>
                    <Lock className="h-4 w-4 text-foreground-muted" />
                  </>
                ) : (
                  <>
                    <span className="text-[11px] font-bold text-foreground-muted">
                      {concluidos} de {semana.dias.length} concluídos
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 text-foreground-muted transition-transform ${expanded ? 'rotate-180' : ''}`}
                    />
                  </>
                )}
              </div>
            </button>

            {expanded && (
              <div className="px-5 pb-5">
                <WeekDayList dias={semana.dias} weekNumero={semana.numero} />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
