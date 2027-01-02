'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { AlertTriangle, ChevronLeft, ChevronRight, ClipboardCheck, Flag, Info, Stethoscope, Timer, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CheckinCard } from './CheckinCard'
import { PlanDataForm } from './PlanDataForm'
import { formatDayMonth, formatKm, formatWorkoutDay, GROUP_LABELS } from '../utils/plan'
import type { PlanResponse, Profile, Week, Workout } from '../types/plan.types'

interface PlanSectionProps {
  plan: PlanResponse
}

// The runner's individual plan (GET /runner/plan): status notices, the
// top card with group + pace zones, the weekly check-in and the week view.
export function PlanSection({ plan }: PlanSectionProps) {
  const [checkinOpen, setCheckinOpen] = useState(Boolean(plan.checkin?.pending))

  // Opens itself when a check-in becomes due; closing is always manual so
  // the confirmation stays on screen after the refetch clears `pending`.
  useEffect(() => {
    if (plan.checkin?.pending) setCheckinOpen(true)
  }, [plan.checkin?.pending])

  // No onboarding profile yet: the form has nowhere to save the test and
  // the goal, so send the runner through onboarding first.
  if (plan.status === 'missing_data' && plan.missing?.includes('profile')) {
    return (
      <div className="space-y-4 rounded-2xl bg-background-secondary p-5">
        <p className="text-sm font-bold text-foreground">Falta completar seu cadastro</p>
        <p className="text-sm text-foreground-muted">
          Para montar seu plano, responda às perguntas iniciais: teste de 3 km, objetivo e dias disponíveis.
        </p>
        <Link
          href="/onboarding"
          className="inline-flex px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold hover:opacity-90 transition-all"
        >
          Completar cadastro
        </Link>
      </div>
    )
  }

  if (plan.status === 'missing_data') {
    return (
      <div className="space-y-4">
        {plan.message && <p className="text-sm text-foreground-muted">{plan.message}</p>}
        <PlanDataForm missing={plan.missing ?? []} />
      </div>
    )
  }

  // checkinOpen keeps the card (and its result) on screen even when the
  // refetch after submitting flips the status, e.g. to suspended on triage.
  // The backend only accepts a check-in while one is pending (from the
  // week's Saturday until its deadline); before that the button would only
  // lead to a 409.
  const canCheckin = Boolean(plan.checkin?.pending) || checkinOpen

  return (
    <div className="space-y-5">
      <StatusNotice plan={plan} />

      {plan.profile && <PlanTopCard plan={plan} profile={plan.profile} />}

      {canCheckin &&
        (checkinOpen ? (
          <CheckinCard
            week={plan.checkin?.pending ? plan.checkin.week : undefined}
            deadline={plan.checkin?.pending ? plan.checkin.deadline : undefined}
            onClose={() => setCheckinOpen(false)}
          />
        ) : (
          <button
            type="button"
            onClick={() => setCheckinOpen(true)}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-background-secondary px-4 text-sm font-bold text-foreground transition-colors hover:bg-background-tertiary"
          >
            <ClipboardCheck className="h-4 w-4 text-accent" />
            Fazer check-in da semana
          </button>
        ))}

      {plan.weeks && plan.weeks.length > 0 && plan.status !== 'suspended' && (
        <PlanWeekView weeks={plan.weeks} currentWeek={plan.currentWeek} />
      )}
    </div>
  )
}

function StatusNotice({ plan }: { plan: PlanResponse }) {
  if (plan.status === 'suspended') {
    return (
      <div role="alert" className="rounded-2xl bg-[rgba(225,29,72,0.1)] p-5">
        <div className="flex items-start gap-3">
          <Stethoscope className="mt-0.5 h-6 w-6 shrink-0 text-[#E11D48]" />
          <div className="space-y-2">
            <p className="font-display text-base font-bold text-foreground">Corrida suspensa por segurança</p>
            {plan.message && <p className="text-sm leading-relaxed text-foreground">{plan.message}</p>}
            <p className="text-sm leading-relaxed text-foreground-muted">
              Não corra até o responsável técnico revisar o seu caso. A RunMind não presta atendimento clínico: em caso
              de dor no peito, desmaio ou falta de ar fora do normal, procure atendimento médico agora.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (plan.status === 'new_test') {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-[rgba(245,158,11,0.12)] p-5">
        <Timer className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
        <div className="space-y-1">
          <p className="text-sm font-bold text-foreground">Hora de refazer o teste de 3 km</p>
          {plan.message && <p className="text-sm leading-relaxed text-foreground-muted">{plan.message}</p>}
        </div>
      </div>
    )
  }

  if (plan.status === 'send_to_trainer') {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-background-secondary p-5">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
        <div className="space-y-1">
          <p className="text-sm font-bold text-foreground">Seu plano vai ser montado pelo treinador</p>
          {plan.message && <p className="text-sm leading-relaxed text-foreground-muted">{plan.message}</p>}
        </div>
      </div>
    )
  }

  if (plan.status === 'completed') {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-accent-dim p-5">
        <Flag className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
        <div className="space-y-1">
          <p className="text-sm font-bold text-foreground">Ciclo concluído</p>
          <p className="text-sm leading-relaxed text-foreground-muted">
            {plan.message || 'Você terminou as semanas do seu plano. Parabéns!'}
          </p>
        </div>
      </div>
    )
  }

  return null
}

function PlanTopCard({ plan, profile }: { plan: PlanResponse; profile: Profile }) {
  const p = profile.paces
  const zones = [
    { label: 'Leve', text: p.easy.text },
    { label: 'Limiar', text: p.threshold.text },
    { label: 'Tiros longos', text: p.longIntervals.text },
    { label: 'Supramáxima', text: p.supramaximal.text },
  ]
  const currentWeek = Math.min(Math.max(plan.currentWeek, 0), plan.totalWeeks)

  return (
    <div className="rounded-2xl bg-background-secondary p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-foreground-muted">Seu grupo</p>
          <p className="font-display text-lg font-bold text-foreground">{profile.groupLabel || GROUP_LABELS[profile.group]}</p>
        </div>
        <div className="text-right">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-foreground-muted">Semana</p>
          <p className="font-display text-lg font-bold tabular-nums text-foreground">
            {plan.currentWeek === 0 ? '—' : currentWeek}
            <span className="text-sm text-foreground-muted"> / {plan.totalWeeks}</span>
          </p>
        </div>
      </div>

      {plan.currentWeek === 0 && plan.start && (
        <p className="mt-1 text-xs text-foreground-muted">Seu plano começa na segunda, {formatDayMonth(plan.start)}.</p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        {zones.map((z) => {
          const isNotUsed = z.text.trim().toLowerCase() === 'não usar'
          return (
            <div key={z.label} className="rounded-xl bg-background-tertiary/60 px-3 py-2.5">
              <p className="text-[10.5px] font-bold uppercase tracking-wide text-foreground-muted">{z.label}</p>
              <p className={cn('mt-0.5 text-sm font-bold tabular-nums', isNotUsed ? 'text-foreground-muted' : 'text-foreground')}>
                {isNotUsed ? 'não usar' : `${z.text} /km`}
              </p>
            </div>
          )
        })}
      </div>
      {p.byEffort && (
        <p className="mt-2 text-xs leading-relaxed text-foreground-muted">
          Como você caminhou no teste, treine pelo esforço: os ritmos acima são só uma referência.
        </p>
      )}

      {profile.plan.text && (
        <p className="mt-4 text-sm leading-relaxed text-foreground">{profile.plan.text}</p>
      )}
    </div>
  )
}

function PlanWeekView({ weeks, currentWeek }: { weeks: Week[]; currentWeek: number }) {
  const sorted = useMemo(() => [...weeks].sort((a, b) => a.number - b.number), [weeks])
  const initialIndex = useMemo(() => {
    const byFlag = sorted.findIndex((s) => s.current)
    if (byFlag >= 0) return byFlag
    const byNumber = sorted.findIndex((s) => s.number === currentWeek)
    if (byNumber >= 0) return byNumber
    return currentWeek > (sorted[sorted.length - 1]?.number ?? 0) ? sorted.length - 1 : 0
  }, [sorted, currentWeek])
  const [index, setIndex] = useState(initialIndex)

  useEffect(() => setIndex(initialIndex), [initialIndex])

  const week = sorted[index]
  if (!week) return null
  // In calendar order when the plan has dates, else in the method's order.
  const workouts = [...week.workouts].sort((a, b) =>
    a.date && b.date ? a.date.localeCompare(b.date) : a.order - b.order
  )

  return (
    <div className="rounded-2xl bg-background-secondary p-5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          aria-label="Semana anterior"
          className="flex h-11 w-11 items-center justify-center rounded-full text-foreground-muted hover:bg-background-tertiary hover:text-foreground disabled:opacity-30"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-bold text-foreground">
            Semana {week.number}
            {week.current && <span className="ml-2 rounded-full bg-accent-dim px-2 py-0.5 text-[10px] font-bold text-accent">ATUAL</span>}
          </p>
          <p className="text-xs text-foreground-muted">
            {week.start && week.end ? `${formatDayMonth(week.start)} a ${formatDayMonth(week.end)} · ` : ''}
            {week.label}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIndex((i) => Math.min(sorted.length - 1, i + 1))}
          disabled={index === sorted.length - 1}
          aria-label="Próxima semana"
          className="flex h-11 w-11 items-center justify-center rounded-full text-foreground-muted hover:bg-background-tertiary hover:text-foreground disabled:opacity-30"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <div className="mt-3 flex justify-center gap-4 text-xs text-foreground-muted tabular-nums">
        <span>{week.volumeMin} min</span>
        <span>{formatKm(week.km)} km</span>
        <span>
          {week.sessions} {week.sessions === 1 ? 'treino' : 'treinos'}
        </span>
      </div>

      {week.decision && (
        <div
          className={cn(
            'mt-4 rounded-xl px-3 py-2.5 text-xs leading-relaxed',
            week.decision.seekCare ? 'bg-[rgba(225,29,72,0.1)]' : 'bg-[rgba(245,158,11,0.1)]'
          )}
        >
          <p className="font-bold text-foreground">Por que esta semana mudou</p>
          <p className="mt-0.5 text-foreground">
            <span className="font-semibold">{week.decision.situation}</span>
            {week.decision.text ? ` · ${week.decision.text}` : ''}
          </p>
          {week.decision.seekCare && (
            <p className="mt-1 flex items-start gap-1.5 font-bold text-[#E11D48]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Procure atendimento médico antes de voltar a correr.
            </p>
          )}
        </div>
      )}

      {workouts.length === 0 ? (
        <p className="mt-4 text-center text-sm text-foreground-muted">Sem treinos nesta semana.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {workouts.map((t) => (
            <WorkoutItem key={`${t.order}-${t.type}`} workout={t} />
          ))}
        </ul>
      )}
    </div>
  )
}

function WorkoutItem({ workout }: { workout: Workout }) {
  return (
    <li
      className={cn(
        'rounded-xl p-3.5',
        workout.hard ? 'bg-[rgba(245,158,11,0.1)] ring-1 ring-[rgba(245,158,11,0.35)]' : 'bg-background-tertiary/60'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-1.5 font-display text-sm font-bold text-foreground">
          <span className="text-[11px] font-bold text-foreground-muted">
            {formatWorkoutDay(workout.day, workout.date) || `${workout.order}.`}
          </span>
          {workout.title}
          {workout.hard && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-500">
              <Zap className="h-3 w-3" />
              forte
            </span>
          )}
        </p>
        <span className="shrink-0 text-xs font-bold tabular-nums text-foreground-muted">
          {workout.minutes} min · {formatKm(workout.km)} km
        </span>
      </div>
      {workout.howTo && (
        <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-foreground-muted">{workout.howTo}</p>
      )}
    </li>
  )
}
