'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUpdatePlanData } from '../hooks/usePlan'
import { isMissing } from '../utils/plan'
import type { PlanDataRequest } from '../types/plan.types'

interface PlanDataFormProps {
  missing: string[]
  onSaved?: () => void
}

const GOALS = [5, 10, 21, 42] as const

const inputCls =
  'w-full rounded-xl bg-background-tertiary px-3 py-2.5 text-base text-foreground placeholder:text-foreground-muted outline-none ring-1 ring-transparent focus:ring-accent [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none'

function Choice({ selected, onClick, children }: { selected: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'min-h-[44px] flex-1 rounded-xl px-3 text-sm font-bold transition-colors',
        selected ? 'bg-accent text-background' : 'bg-background-tertiary text-foreground-muted hover:text-foreground'
      )}
    >
      {children}
    </button>
  )
}

function toNumber(text: string): number | undefined {
  if (text.trim() === '') return undefined
  const n = Number(text.replace(',', '.'))
  return Number.isFinite(n) ? n : undefined
}

// Missing-data form — the calculator inputs onboarding didn't collect.
// Always asks the two new questions (walked in the test, longest run in
// the last 30 days); asks the rest only when the API lists them in
// `missing`. Sends only what was answered (PUT /runner/plan/data).
export function PlanDataForm({ missing, onSaved }: PlanDataFormProps) {
  const { updateData, isSaving, error, fieldErrors } = useUpdatePlanData()

  const needsTest = isMissing(missing, 'test3km')
  const needsGoal = isMissing(missing, 'goal')
  const needsVolume = isMissing(missing, 'volume')
  const needsMonths = isMissing(missing, 'months')
  const needsDays = isMissing(missing, 'days')

  const [walkedInTest, setWalkedInTest] = useState<boolean | null>(null)
  const [longestRun, setLongestRun] = useState('')
  const [isUnknown, setIsUnknown] = useState(false)
  const [testMin, setTestMin] = useState('')
  const [testSec, setTestSec] = useState('')
  const [goal, setGoal] = useState<(typeof GOALS)[number] | null>(null)
  const [volume, setVolume] = useState('')
  const [months, setMonths] = useState('')

  const testSeconds = (toNumber(testMin) ?? 0) * 60 + (toNumber(testSec) ?? 0)
  const isTestValid = testSeconds >= 7 * 60 && testSeconds <= 60 * 60
  const isTestTouched = testMin !== '' || testSec !== ''

  const missingRequired =
    (needsTest && !isTestValid) ||
    (needsGoal && goal === null) ||
    (needsVolume && toNumber(volume) === undefined) ||
    (needsMonths && toNumber(months) === undefined)

  const buildRequest = (): PlanDataRequest => {
    const req: PlanDataRequest = {}
    if (walkedInTest !== null) req.walkedInTest = walkedInTest
    if (isUnknown) req.longestRun30dMin = null
    else if (toNumber(longestRun) !== undefined) req.longestRun30dMin = toNumber(longestRun)
    if (needsTest && isTestValid) req.test3kmSeconds = testSeconds
    if (needsGoal && goal !== null) req.goalKm = goal
    if (needsVolume && toNumber(volume) !== undefined) req.volumeKmWeek = toNumber(volume)
    if (needsMonths && toNumber(months) !== undefined) req.monthsRunning = toNumber(months)
    return req
  }

  const request = buildRequest()
  const hasAnything = Object.keys(request).length > 0
  const fieldError = (field: string) => fieldErrors?.[field] ?? null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (missingRequired || !hasAnything) return
    try {
      await updateData(request)
      onSaved?.()
    } catch (err) {
      console.error('Error saving plan data:', err)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-background-secondary p-5">
      <div>
        <p className="font-display text-base font-bold text-foreground">Faltam alguns dados para montar seu plano</p>
        <p className="mt-1 text-sm text-foreground-muted">Leva menos de um minuto.</p>
      </div>

      {needsTest && (
        <div className="space-y-2">
          <p className="text-sm font-bold text-foreground">Qual foi o seu tempo no teste de 3 km?</p>
          <p className="text-xs text-foreground-muted">Corra 3 km no seu ritmo mais forte possível e digite o tempo total.</p>
          <div className="flex items-center gap-2">
            <input
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="min"
              aria-label="Minutos do teste de 3 km"
              value={testMin}
              onChange={(e) => setTestMin(e.target.value)}
              className={cn(inputCls, 'w-20 text-center')}
            />
            <span className="font-bold text-foreground-muted">:</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={59}
              placeholder="seg"
              aria-label="Segundos do teste de 3 km"
              value={testSec}
              onChange={(e) => setTestSec(e.target.value)}
              className={cn(inputCls, 'w-20 text-center')}
            />
          </div>
          {isTestTouched && !isTestValid && <p className="text-xs text-red-400">O tempo precisa ficar entre 7 e 60 minutos.</p>}
          {fieldError('test3kmSeconds') && <p className="text-xs text-red-400">{fieldError('test3kmSeconds')}</p>}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-bold text-foreground">Você walkedInTest durante o teste de 3 km?</p>
        <div className="flex gap-2">
          <Choice selected={walkedInTest === true} onClick={() => setWalkedInTest(true)}>
            Sim
          </Choice>
          <Choice selected={walkedInTest === false} onClick={() => setWalkedInTest(false)}>
            Não
          </Choice>
        </div>
        {fieldError('walkedInTest') && <p className="text-xs text-red-400">{fieldError('walkedInTest')}</p>}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold text-foreground">Sua maior corrida nos últimos 30 dias, em minutos</p>
        <div className="flex gap-2">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Ex.: 40"
            aria-label="Maior corrida nos últimos 30 dias, em minutos"
            value={isUnknown ? '' : longestRun}
            disabled={isUnknown}
            onChange={(e) => setLongestRun(e.target.value)}
            className={cn(inputCls, 'flex-1 disabled:opacity-40')}
          />
          <button
            type="button"
            onClick={() => setIsUnknown((v) => !v)}
            aria-pressed={isUnknown}
            className={cn(
              'min-h-[44px] shrink-0 rounded-xl px-4 text-sm font-bold transition-colors',
              isUnknown ? 'bg-accent text-background' : 'bg-background-tertiary text-foreground-muted hover:text-foreground'
            )}
          >
            Não sei
          </button>
        </div>
        <p className="text-xs text-foreground-muted">Opcional.</p>
        {fieldError('longestRun30dMin') && <p className="text-xs text-red-400">{fieldError('longestRun30dMin')}</p>}
      </div>

      {needsGoal && (
        <div className="space-y-2">
          <p className="text-sm font-bold text-foreground">Qual distância você quer correr?</p>
          <div className="flex gap-2">
            {GOALS.map((o) => (
              <Choice key={o} selected={goal === o} onClick={() => setGoal(o)}>
                {o} km
              </Choice>
            ))}
          </div>
          {fieldError('goalKm') && <p className="text-xs text-red-400">{fieldError('goalKm')}</p>}
        </div>
      )}

      {needsVolume && (
        <label className="block space-y-2">
          <span className="text-sm font-bold text-foreground">Quantos km você corre por semana hoje?</span>
          <input
            type="number"
            inputMode="decimal"
            min={0}
            placeholder="Ex.: 15 (0 se ainda não corre)"
            value={volume}
            onChange={(e) => setVolume(e.target.value)}
            className={inputCls}
          />
          {fieldError('volumeKmWeek') && <p className="text-xs text-red-400">{fieldError('volumeKmWeek')}</p>}
        </label>
      )}

      {needsMonths && (
        <label className="block space-y-2">
          <span className="text-sm font-bold text-foreground">Há quantos months você corre?</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Ex.: 6 (0 se está começando)"
            value={months}
            onChange={(e) => setMonths(e.target.value)}
            className={inputCls}
          />
          {fieldError('monthsRunning') && <p className="text-xs text-red-400">{fieldError('monthsRunning')}</p>}
        </label>
      )}

      {needsDays && (
        <p className="rounded-xl bg-background-tertiary px-3 py-2.5 text-xs leading-relaxed text-foreground-muted">
          Também falta saber quantos dias por semana você pode treinar. Conte para a Kili no chat.
        </p>
      )}

      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={isSaving || missingRequired || !hasAnything}
        className="flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-sm font-bold text-background transition-all hover:opacity-90 disabled:opacity-50"
      >
        {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
        {isSaving ? 'Salvando...' : 'Salvar e montar meu plano'}
      </button>
    </form>
  )
}
