'use client'

import Link from 'next/link'
import { Loader2 } from 'lucide-react'
import { useMyGroup } from '@/features/my-group'
import { findCurrentWeek, findTodayDayIndex } from '@/features/my-group/utils/currentWeek'
import { DOW, typeMeta } from '@/features/my-group/utils/workoutType'
import type { DiaTreino } from '@/features/my-group/types/myGroup.types'

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string) => void
}

const suggestions = [
  'Que treino devo fazer hoje?',
  'Como melhorar meu pace?',
  'Sinto uma dor, o que eu faço?',
  'Me indica um vídeo sobre técnica de corrida',
  'Tem alguma notícia de corrida hoje?',
]

export function WelcomeScreen({ onSelectPrompt }: WelcomeScreenProps) {
  const { myGroup, isLoading } = useMyGroup()

  const planoDias = myGroup?.grupo.status === 'aprovado' ? myGroup.grupo.planoDias : undefined
  const semana = planoDias && planoDias.length > 0 ? findCurrentWeek(planoDias) : undefined
  const todayIdx = semana ? findTodayDayIndex(semana.dias) : -1

  return (
    <div className="flex flex-1 flex-col px-4 py-6 overflow-y-auto">
      <div className="mx-auto w-full max-w-lg space-y-5">
        {/* Prévia da semana atual — nunca o plano completo */}
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-foreground-muted" />
          </div>
        ) : (
          semana && (
            <div className="rounded-2xl border border-border bg-background-secondary p-4">
              <div className="mb-3 flex items-baseline justify-between">
                <p className="font-display text-sm font-bold text-foreground">Semana {semana.numero}</p>
                <Link href="/group" className="text-[11px] font-bold text-accent hover:opacity-80">
                  Ver plano
                </Link>
              </div>
              <WeekList dias={semana.dias} todayIndex={todayIdx} />
            </div>
          )
        )}

        {/* Suggestion prompts — text style */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-foreground-muted uppercase tracking-wider">Sugestões</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((text) => (
              <button
                key={text}
                onClick={() => onSelectPrompt(text)}
                className="rounded-full border border-border px-3.5 py-2 text-xs text-foreground-muted hover:text-foreground hover:border-foreground-muted transition-colors"
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// Readable 7-day list for the current week — each row names the day,
// workout and distance, unlike features/my-group's WeekPreview (a dot-only
// strip meant for the onboarding success card) or the full GroupCalendar
// (interactive drill-down + injury-report flow, too heavy for a welcome
// screen).
function WeekList({ dias, todayIndex }: { dias: DiaTreino[]; todayIndex: number }) {
  return (
    <div className="space-y-1">
      {dias.map((d, i) => {
        const today = i === todayIndex
        const meta = typeMeta(d.tipo)
        return (
          <div
            key={i}
            className="flex items-center gap-3 rounded-lg px-2 py-1.5"
            style={{ background: today ? 'var(--accent-dim)' : 'transparent' }}
          >
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: meta.color }} />
            <span className="w-8 shrink-0 text-[10.5px] font-bold uppercase tracking-wide text-foreground-muted">
              {DOW[i]}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{d.titulo}</span>
            <span className="shrink-0 text-[11px] font-bold text-foreground-muted">{d.km || '—'}</span>
          </div>
        )
      })}
    </div>
  )
}
