'use client'

import { useState } from 'react'
import { ArrowLeft, ChevronDown, ChevronUp, Loader2, Timer } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMyGroup } from '../hooks/useMyGroup'
import { useRetryTeste3km } from '../hooks/useRetryTeste3km'
import { usePlan } from '../hooks/usePlan'
import { GroupCalendar } from './GroupCalendar'
import { PlanSection } from './PlanSection'
import { findCurrentWeek } from '../utils/currentWeek'
import { AhaMomentScreen } from '@/features/onboarding'

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

// A light/dark-aware time input for this screen's own theme tokens —
// deliberately not onboarding's <TimeInput>, which hardcodes the
// onboarding flow's always-dark --ob-* vars and would render broken
// here (those vars are only defined inside OnboardingFlow/
// AhaMomentScreen's own ONBOARDING_THEME wrapper, not on this page).
function TimeUnitInput({
  value,
  label,
  onChange,
  max,
}: {
  value: number | null
  label: string
  onChange: (v: number | null) => void
  max: number
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={() => onChange(clamp((value ?? 0) + 1, 0, max))}
        className="text-foreground-muted hover:text-accent transition-colors"
        aria-label={`Aumentar ${label}`}
      >
        <ChevronUp size={18} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? null : clamp(Number(e.target.value), 0, max))}
        placeholder="00"
        className="w-[72px] rounded-2xl bg-background-tertiary px-2 py-3 text-[28px] font-display font-bold text-center text-foreground placeholder:text-foreground-muted focus:outline-none focus:border-accent transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onChange(clamp((value ?? 0) - 1, 0, max))}
        className="text-foreground-muted hover:text-accent transition-colors"
        aria-label={`Diminuir ${label}`}
      >
        <ChevronDown size={18} />
      </button>
      <span className="text-[10px] font-semibold text-foreground-muted uppercase tracking-wide">{label}</span>
    </div>
  )
}

const NIVEL_LABELS: Record<string, string> = {
  inicio: 'Início',
  base: 'Base',
  estruturado: 'Estruturado',
}

// Skipped the 3km test during onboarding ("Ainda não fiz o teste")? No
// classification ever ran, so useMyGroup resolves null forever until this
// retry flow supplies the one missing input. Two states here (the banner,
// then the inline time input) — the aha-moment takeover on success is
// owned by MyGroupScreen itself (see onClassified), not nested here, so
// it can replace the whole screen instead of double-stacking headers.
function MissingTeste3km({ onClassified }: { onClassified: () => void }) {
  const [step, setStep] = useState<'banner' | 'input'>('banner')
  const [seconds, setSeconds] = useState<number | null>(null)
  const { submit, isSubmitting, error } = useRetryTeste3km()

  if (step === 'banner') {
    return (
      <div className="bg-background-secondary rounded-2xl p-5 text-center">
        <Timer className="h-8 w-8 mx-auto mb-3 text-accent" />
        <p className="text-sm font-bold text-foreground mb-1">Complete o teste de 3km</p>
        <p className="text-sm text-foreground-muted max-w-xs mx-auto mb-4">
          Esse resultado é o que gera o seu plano de treino — sem ele, seu grupo fica pendente.
        </p>
        <button
          onClick={() => setStep('input')}
          className="px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold hover:opacity-90 transition-all"
        >
          Completar teste de 3km
        </button>
      </div>
    )
  }

  return (
    <div className="bg-background-secondary rounded-2xl p-5">
      <p className="text-sm font-bold text-foreground mb-1 text-center">Qual foi o seu tempo no teste de 3km?</p>
      <p className="text-xs text-foreground-muted text-center mb-5">
        Precisa ser um teste recente — corra 3km no seu ritmo mais forte possível.
      </p>
      <div className="flex items-center justify-center gap-3">
        <TimeUnitInput
          value={seconds ? Math.floor(seconds / 60) : null}
          label="Minutos"
          max={90}
          onChange={(m) => setSeconds((m ?? 0) * 60 + (seconds ? seconds % 60 : 0))}
        />
        <span className="font-display font-bold text-3xl text-foreground-muted pb-5">:</span>
        <TimeUnitInput
          value={seconds ? seconds % 60 : null}
          label="Segundos"
          max={59}
          onChange={(s) => setSeconds((seconds ? Math.floor(seconds / 60) : 0) * 60 + (s ?? 0))}
        />
      </div>
      <button
        type="button"
        onClick={() => setStep('banner')}
        className="block mx-auto mt-4 text-sm font-semibold underline underline-offset-2 text-foreground-muted hover:text-foreground transition-colors"
      >
        Cancelar
      </button>
      {error && <p className="text-sm text-red-400 text-center mt-4">{error}</p>}
      <button
        onClick={async () => {
          if (!seconds) return
          if (await submit(seconds)) onClassified()
        }}
        disabled={!seconds || isSubmitting}
        className="w-full mt-5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold hover:opacity-90 transition-all disabled:opacity-50"
      >
        {isSubmitting ? 'Enviando...' : 'Enviar e gerar meu plano'}
      </button>
    </div>
  )
}

export function MyGroupScreen() {
  const router = useRouter()
  const { myGroup, isLoading: groupLoading, isError, isFetching, refetch } = useMyGroup()
  const planQuery = usePlan()
  const [justClassified, setJustClassified] = useState(false)
  const isLoading = groupLoading || planQuery.isLoading
  // With an individual plan (GET /runner/plan), missing data — including
  // the 3 km test — is collected by PlanSection's own form instead of the
  // legacy MissingTeste3km flow, so the runner never sees two prompts.
  const hasPlan = planQuery.plan !== null
  // The calculator's plan replaces the old group calendar: with weeks to
  // show, the group block below is hidden.
  const hasIndividualPlan = (planQuery.plan?.weeks?.length ?? 0) > 0

  if (justClassified) {
    return <AhaMomentScreen returnTo="/group" />
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center bg-background px-4">
        <button
          onClick={() => router.push('/chat')}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center text-foreground-muted hover:text-foreground"
          aria-label="Voltar ao chat"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <span className="font-display font-bold text-sm text-foreground tracking-tight">Plano de treino</span>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-foreground-muted" />
            </div>
          ) : isError ? (
            <div className="text-center py-12">
              <p className="text-sm text-foreground-muted mb-3">Erro ao carregar seu grupo.</p>
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="px-4 py-2 rounded-full bg-accent text-background text-sm font-bold hover:opacity-90 transition-all disabled:opacity-50"
              >
                Tentar novamente
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {planQuery.isError && (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-background-secondary px-4 py-3 text-sm text-foreground-muted">
                  <span>Erro ao carregar seu plano individual.</span>
                  <button
                    onClick={() => planQuery.refetch()}
                    disabled={planQuery.isFetching}
                    className="shrink-0 px-3 py-1.5 rounded-full bg-accent text-background text-xs font-bold hover:opacity-90 transition-all disabled:opacity-50"
                  >
                    Tentar novamente
                  </button>
                </div>
              )}

              {planQuery.plan && (
                <PlanSection
                  plan={planQuery.plan}
                  groupWeek={
                    myGroup?.grupo.planoDias?.length ? findCurrentWeek(myGroup.grupo.planoDias) : undefined
                  }
                  distance={myGroup?.grupo.distancia?.replace(/(\d)km$/i, '$1 km')}
                />
              )}

              {hasIndividualPlan ? null : !myGroup ? (
                !hasPlan && <MissingTeste3km onClassified={() => setJustClassified(true)} />
              ) : (
                <div className="space-y-5">
                  {hasPlan && (
                    <p className="pt-2 text-[11px] font-bold uppercase tracking-wide text-foreground-muted">
                      Calendário do grupo
                    </p>
                  )}
                  <div className="bg-background-secondary rounded-2xl p-5">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-1">
                      Seu grupo
                    </p>
                    <p className="text-lg font-display font-bold text-foreground">
                      {NIVEL_LABELS[myGroup.grupo.nivel] ?? myGroup.grupo.nivel} · {myGroup.grupo.distancia}
                    </p>
                  </div>

                  {myGroup.grupo.status === 'aprovado' ? (
                    myGroup.grupo.planoDias && myGroup.grupo.planoDias.length > 0 ? (
                      <GroupCalendar semanas={myGroup.grupo.planoDias} />
                    ) : (
                      <div className="bg-background-secondary rounded-2xl p-5">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-3">
                          Plano de treino
                        </p>
                        <p className="text-sm text-foreground whitespace-pre-line">{myGroup.grupo.planoBase}</p>
                      </div>
                    )
                  ) : (
                    <div className="bg-background-secondary rounded-2xl p-5">
                      <p className="text-sm text-foreground-muted">
                        A Kili ainda está preparando o plano do seu grupo. Volte em breve.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
