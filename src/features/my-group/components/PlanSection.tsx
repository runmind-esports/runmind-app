'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ClipboardCheck, Flag, Info, Stethoscope, Timer } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CheckinCard } from './CheckinCard'
import { PlanDataForm } from './PlanDataForm'
import { CurrentWeek } from './CurrentWeek'
import type { DiaTreino, SemanaTreino } from '../types/myGroup.types'
import { GROUP_LABELS } from '../utils/plan'
import type { PlanResponse, Profile, Week } from '../types/plan.types'

interface PlanSectionProps {
  plan: PlanResponse
  // The current week from "meu grupo" (same source as the app), with the
  // days' status; without it, the calculator's week is shown.
  groupWeek?: SemanaTreino
  distance?: string
}

// The runner's individual plan (GET /runner/plan): status notices, the
// top card with group + pace zones, the weekly check-in and the week view.
export function PlanSection({ plan, groupWeek, distance }: PlanSectionProps) {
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

  const week = plan.status === 'suspended' ? undefined : groupWeek ?? calculatorWeek(plan)
  const planWeek = week ? plan.weeks?.find((w) => w.number === week.numero) : undefined
  const groupLabel = plan.profile ? plan.profile.groupLabel || GROUP_LABELS[plan.profile.group] : undefined

  return (
    <div className="space-y-5">
      <StatusNotice plan={plan} />

      {week && (
        <CurrentWeek
          semana={week}
          groupLabel={groupLabel}
          distance={distance}
          totalWeeks={plan.totalWeeks}
          startsOn={plan.currentWeek === 0 ? plan.start : undefined}
          plannedKm={planWeek?.km}
        />
      )}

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

      {plan.profile && <PacesCard profile={plan.profile} />}
    </div>
  )
}

// The calculator's current week (week 1 before the start) as the 7 days
// the week view shows, for when "meu grupo" has no calendar.
function calculatorWeek(plan: PlanResponse): SemanaTreino | undefined {
  const weeks = plan.weeks ?? []
  const w: Week | undefined =
    weeks.find((s) => s.current) ?? weeks.find((s) => s.number === Math.max(plan.currentWeek, 1))
  if (!w || !w.start) return undefined
  const start = new Date(`${w.start}T12:00:00`)
  const iso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  const dias: DiaTreino[] = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return { tipo: 'descanso', titulo: 'Descanso', descricao: 'Dia livre para recuperar.', km: '', data: iso(d) }
  })
  for (const t of w.workouts) {
    if (!t.date) continue
    const i = dias.findIndex((d) => d.data === t.date)
    if (i < 0) continue
    dias[i] = {
      tipo: t.type === 'long_run' ? 'longao' : t.hard ? 'qualidade' : 'facil',
      titulo: t.title,
      descricao: t.howTo,
      km: String(t.km),
      minutes: t.minutes,
      data: t.date,
    }
  }
  return { numero: w.number, dias }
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

function PacesCard({ profile }: { profile: Profile }) {
  const p = profile.paces
  const zones = [
    { label: 'Leve', text: p.easy.text },
    { label: 'Limiar', text: p.threshold.text },
    { label: 'Tiros longos', text: p.longIntervals.text },
    { label: 'Supramáxima', text: p.supramaximal.text },
  ]

  return (
    <div className="rounded-3xl bg-background-secondary p-5">
      <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted">Seus ritmos</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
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
      {profile.plan.text && <p className="mt-4 text-sm leading-relaxed text-foreground">{profile.plan.text}</p>}
    </div>
  )
}
