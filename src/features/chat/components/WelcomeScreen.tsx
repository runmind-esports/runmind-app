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
  'Mostra meus treinos da semana',
  'Como melhorar meu pace?',
  'Sinto uma dor, o que eu faço?',
  'Posso adiantar o treino de amanhã?',
]

export function WelcomeScreen({ onSelectPrompt }: WelcomeScreenProps) {
  const { myGroup, isLoading } = useMyGroup()

  const planoDias = myGroup?.grupo.status === 'aprovado' ? myGroup.grupo.planoDias : undefined
  const semana = planoDias && planoDias.length > 0 ? findCurrentWeek(planoDias) : undefined
  const todayIdx = semana ? findTodayDayIndex(semana.dias) : -1
  const today = todayIdx >= 0 ? semana?.dias[todayIdx] : undefined

  return (
    <div className="flex flex-1 flex-col px-4 py-6 overflow-y-auto">
      <div className="mx-auto w-full max-w-lg space-y-5">
        {/* Prévia leve da semana atual — nunca o plano completo */}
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
              <WeekDots dias={semana.dias} todayIndex={todayIdx} />
              {today && (
                <div className="mt-3 border-t border-border pt-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-foreground-muted">
                    Hoje · {today.km || 'descanso'}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-foreground">{today.titulo}</p>
                </div>
              )}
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

// Compact theme-aware dot strip — unlike features/my-group's WeekPreview
// (hardcoded light styling for the onboarding success card), this reads
// colors from the app's own tokens so it fits the chat's dark theme.
function WeekDots({ dias, todayIndex }: { dias: DiaTreino[]; todayIndex: number }) {
  return (
    <div className="flex gap-1.5">
      {dias.map((d, i) => (
        <div
          key={i}
          className="flex flex-1 flex-col items-center gap-1.5 rounded-lg border px-1 py-1.5"
          style={{
            borderColor: i === todayIndex ? 'var(--accent)' : 'var(--border)',
            background: i === todayIndex ? 'var(--accent-dim)' : 'transparent',
          }}
        >
          <span className="text-[9px] font-bold tracking-wide text-foreground-muted">{DOW[i]}</span>
          <span
            className="h-[7px] w-[7px] rounded-full"
            style={{ background: d.concluido ? 'var(--accent)' : typeMeta(d.tipo).color }}
          />
        </div>
      ))}
    </div>
  )
}
