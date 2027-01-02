'use client'

import { Fragment, useState } from 'react'
import { ChevronDown, ChevronRight, Loader2, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSimulate } from '../hooks/useMethod'
import { GROUP_LABELS, WEEK_TYPE_LABELS, formatKm, formatNumber } from '../utils/format'
import type { CalculatorInput, GoalKm, Params, Profile, Week, Workout } from '../types/method.types'

interface SimulatorTabProps {
  draft: Params
  input: CalculatorInput
  onChangeInput: (input: CalculatorInput) => void
}

export const DEFAULT_INPUT: CalculatorInput = {
  test3kmSeconds: 990,
  walkedInTest: false,
  volumeKmWeek: 20,
  monthsRunning: 12,
  availableDays: 4,
  longestRun30dMin: 60,
  goalKm: 10,
}

const GOALS: GoalKm[] = [5, 10, 21, 42]
const DAYS = [2, 3, 4, 5, 6, 7]

const inputCls =
  'w-full rounded-lg bg-background-tertiary px-3 py-2 text-sm text-foreground outline-none ring-1 ring-transparent focus:ring-accent'
const labelCls = 'text-[11px] font-bold uppercase tracking-wide text-foreground-muted'

function numOrNull(text: string): number | null {
  if (text.trim() === '') return null
  const n = Number(text.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

// Simulator — the spreadsheet's "Calculadora" tab: same inputs, runs the
// current (unsaved) draft and the published version side by side.
export function SimulatorTab({ draft, input, onChangeInput }: SimulatorTabProps) {
  const { simulate, result, isSimulating, errorMessage, fieldErrors } = useSimulate()
  const set = <K extends keyof CalculatorInput>(key: K, value: CalculatorInput[K]) =>
    onChangeInput({ ...input, [key]: value })

  const testMin = Math.floor(input.test3kmSeconds / 60)
  const testSec = input.test3kmSeconds % 60
  const inputError = (field: keyof CalculatorInput) => fieldErrors?.[`input.${field}`] ?? null
  const paramsErrors = fieldErrors
    ? Object.entries(fieldErrors).filter(([k]) => k.startsWith('params.'))
    : []

  const run = () => simulate({ input, params: draft, compare: true })

  return (
    <div className="space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          run()
        }}
        className="rounded-2xl bg-background-secondary p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-1.5">
            <span className={labelCls}>Teste de 3 km</span>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                aria-label="Minutos do teste de 3 km"
                value={testMin}
                onChange={(e) => set('test3kmSeconds', Math.max(0, Number(e.target.value) || 0) * 60 + testSec)}
                className={cn(inputCls, 'w-16 text-center')}
              />
              <span className="text-xs text-foreground-muted">min</span>
              <input
                type="number"
                min={0}
                max={59}
                aria-label="Segundos do teste de 3 km"
                value={testSec}
                onChange={(e) =>
                  set('test3kmSeconds', testMin * 60 + Math.min(59, Math.max(0, Number(e.target.value) || 0)))
                }
                className={cn(inputCls, 'w-16 text-center')}
              />
              <span className="text-xs text-foreground-muted">s</span>
            </div>
            <FieldError message={inputError('test3kmSeconds')} />
          </div>

          <div className="space-y-1.5">
            <span className={labelCls}>Caminhou no teste</span>
            <div className="flex gap-2">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  onClick={() => set('walkedInTest', v)}
                  className={cn(
                    'flex-1 rounded-lg px-3 py-2 text-sm font-bold transition-colors',
                    input.walkedInTest === v ? 'bg-accent text-background' : 'bg-background-tertiary text-foreground-muted'
                  )}
                >
                  {v ? 'Sim' : 'Não'}
                </button>
              ))}
            </div>
            <FieldError message={inputError('walkedInTest')} />
          </div>

          <label className="space-y-1.5">
            <span className={labelCls}>Volume (km/semana)</span>
            <input
              type="number"
              min={0}
              step="0.5"
              value={input.volumeKmWeek}
              onChange={(e) => set('volumeKmWeek', numOrNull(e.target.value) ?? 0)}
              className={inputCls}
            />
            <FieldError message={inputError('volumeKmWeek')} />
          </label>

          <label className="space-y-1.5">
            <span className={labelCls}>Meses correndo</span>
            <input
              type="number"
              min={0}
              value={input.monthsRunning}
              onChange={(e) => set('monthsRunning', numOrNull(e.target.value) ?? 0)}
              className={inputCls}
            />
            <FieldError message={inputError('monthsRunning')} />
          </label>

          <div className="space-y-1.5">
            <span className={labelCls}>Dias disponíveis</span>
            <div className="flex gap-1">
              {DAYS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => set('availableDays', d)}
                  className={cn(
                    'flex-1 rounded-lg py-2 text-sm font-bold transition-colors',
                    input.availableDays === d ? 'bg-accent text-background' : 'bg-background-tertiary text-foreground-muted'
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
            <FieldError message={inputError('availableDays')} />
          </div>

          <label className="space-y-1.5">
            <span className={labelCls}>Maior corrida 30 dias (min)</span>
            <input
              type="number"
              min={0}
              placeholder="Opcional"
              value={input.longestRun30dMin ?? ''}
              onChange={(e) => set('longestRun30dMin', numOrNull(e.target.value) ?? undefined)}
              className={inputCls}
            />
            <FieldError message={inputError('longestRun30dMin')} />
          </label>

          <div className="space-y-1.5">
            <span className={labelCls}>Objetivo</span>
            <div className="flex gap-1">
              {GOALS.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => set('goalKm', o)}
                  className={cn(
                    'flex-1 rounded-lg py-2 text-sm font-bold transition-colors',
                    input.goalKm === o ? 'bg-accent text-background' : 'bg-background-tertiary text-foreground-muted'
                  )}
                >
                  {o}
                </button>
              ))}
            </div>
            <FieldError message={inputError('goalKm')} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1.5">
              <span className={labelCls}>Sexo</span>
              <select value={input.sex ?? ''} onChange={(e) => set('sex', e.target.value || undefined)} className={inputCls}>
                <option value="">—</option>
                <option value="F">Feminino</option>
                <option value="M">Masculino</option>
              </select>
              <FieldError message={inputError('sex')} />
            </label>
            <label className="space-y-1.5">
              <span className={labelCls}>Idade</span>
              <input
                type="number"
                min={0}
                placeholder="Opcional"
                value={input.age ?? ''}
                onChange={(e) => set('age', numOrNull(e.target.value) ?? undefined)}
                className={inputCls}
              />
              <FieldError message={inputError('age')} />
            </label>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-foreground-muted">Simula com o rascunho atual (inclusive o que ainda não foi salvo) e compara com a publicada.</p>
          <button
            type="submit"
            disabled={isSimulating}
            className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-background transition-all hover:opacity-90 disabled:opacity-50"
          >
            {isSimulating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
            Simular
          </button>
        </div>
        {errorMessage && <p className="mt-3 text-sm text-red-400">{errorMessage}</p>}
        {paramsErrors.length > 0 && (
          <ul className="mt-2 space-y-0.5 text-xs text-red-400">
            {paramsErrors.map(([k, msg]) => (
              <li key={k}>
                <span className="font-mono">{k.replace(/^params\./, '')}</span>: {msg}
              </li>
            ))}
          </ul>
        )}
      </form>

      {isSimulating && !result && (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-foreground-muted" />
        </div>
      )}

      {!result && !isSimulating && !errorMessage && (
        <p className="py-6 text-center text-sm text-foreground-muted">Preencha os dados e clique em Simular.</p>
      )}

      {result && (
        <div className={cn('space-y-6 transition-opacity', isSimulating && 'opacity-60')}>
          <ProfileCard profile={result.profile} compared={result.comparison?.profile} version={result.comparison?.version} />
          <WeeksComparison
            weeks={result.weeks}
            publishedWeeks={result.comparison?.weeks ?? null}
            version={result.comparison?.version}
          />
        </div>
      )}
    </div>
  )
}

function FieldError({ message }: { message: string | null }) {
  if (!message) return null
  return <p className="text-[11px] text-red-400">{message}</p>
}

function CompareValue({ value, other }: { value: string; other?: string }) {
  const differs = other !== undefined && other !== value
  return (
    <span>
      <span className={cn('font-semibold text-foreground', differs && 'text-accent')}>{value}</span>
      {differs && <span className="ml-1.5 text-[11px] text-foreground-muted line-through">{other}</span>}
    </span>
  )
}

function ProfileCard({ profile, compared, version }: { profile: Profile; compared?: Profile; version?: number }) {
  const r = profile.paces
  const c = compared?.paces
  const rows: { label: string; value: string; other?: string }[] = [
    { label: 'Grupo pelo teste', value: GROUP_LABELS[profile.testGroup], other: compared && GROUP_LABELS[compared.testGroup] },
    { label: 'Grupo pelo histórico', value: GROUP_LABELS[profile.historyGroup], other: compared && GROUP_LABELS[compared.historyGroup] },
    { label: 'Índice de condicionamento', value: formatNumber(profile.index), other: compared && formatNumber(compared.index) },
    { label: 'Máximo de sessões', value: String(profile.maxSessions), other: compared && String(compared.maxSessions) },
    { label: 'Teto de volume', value: `${formatNumber(profile.volumeCapMin, 0)} min`, other: compared && `${formatNumber(compared.volumeCapMin, 0)} min` },
  ]
  const paces: { label: string; value: string; other?: string }[] = [
    { label: 'Teste', value: r.test.text, other: c?.test.text },
    { label: 'Leve', value: r.easy.text, other: c?.easy.text },
    { label: 'Limiar', value: r.threshold.text, other: c?.threshold.text },
    { label: 'Tiros longos', value: r.longIntervals.text, other: c?.longIntervals.text },
    { label: 'Supramáxima', value: r.supramaximal.text, other: c?.supramaximal.text },
  ]

  return (
    <section className="rounded-2xl bg-background-secondary p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={labelCls}>Perfil</p>
          <p className="font-display text-xl font-bold text-foreground">
            <CompareValue value={profile.groupLabel} other={compared?.groupLabel} />
          </p>
        </div>
        {version !== undefined && (
          <p className="text-[11px] text-foreground-muted">
            <span className="text-accent">Rascunho</span> · <span className="line-through">publicada v{version}</span>
          </p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <dl className="space-y-2 text-sm">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <dt className="text-foreground-muted">{row.label}</dt>
              <dd className="text-right">
                <CompareValue value={row.value} other={row.other} />
              </dd>
            </div>
          ))}
        </dl>
        <dl className="space-y-2 text-sm">
          {paces.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <dt className="text-foreground-muted">Ritmo {row.label.toLowerCase()}</dt>
              <dd className="text-right tabular-nums">
                <CompareValue value={row.value} other={row.other} />
              </dd>
            </div>
          ))}
          {r.byEffort && <p className="text-xs text-amber-400">Caminhou no teste: treina por esforço.</p>}
        </dl>
      </div>

      <div className="mt-5 rounded-xl bg-background-tertiary/60 p-4">
        <p className={labelCls}>Plano indicado</p>
        <p className="mt-1 text-sm leading-relaxed text-foreground">{profile.plan.text}</p>
        {compared && compared.plan.text !== profile.plan.text && (
          <p className="mt-2 text-xs leading-relaxed text-foreground-muted">
            <span className="font-bold">Publicada:</span> {compared.plan.text}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-foreground-muted">
          {profile.startingFromZero && <span className="rounded-full bg-background-tertiary px-2 py-0.5">Começando do zero</span>}
          {profile.runWalk && <span className="rounded-full bg-background-tertiary px-2 py-0.5">Corrida e caminhada</span>}
        </div>
      </div>
    </section>
  )
}

type Metric = 'volumeMin' | 'km' | 'sessions' | 'longRunMin' | 'hardWorkouts'
const METRICS: { key: Metric; label: string; fmt: (n: number) => string }[] = [
  { key: 'volumeMin', label: 'Volume (min)', fmt: (n) => formatNumber(n, 0) },
  { key: 'km', label: 'km', fmt: formatKm },
  { key: 'sessions', label: 'Sessões', fmt: (n) => String(n) },
  { key: 'longRunMin', label: 'Longão (min)', fmt: (n) => formatNumber(n, 0) },
  { key: 'hardWorkouts', label: 'Fortes', fmt: (n) => String(n) },
]

function WeeksComparison({
  weeks,
  publishedWeeks,
  version,
}: {
  weeks: Week[]
  publishedWeeks: Week[] | null
  version?: number
}) {
  const [open, setOpen] = useState<Set<number>>(new Set())
  const toggle = (n: number) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(n)) next.delete(n)
      else next.add(n)
      return next
    })

  const publishedByNumber = new Map((publishedWeeks ?? []).map((w) => [w.number, w]))
  const numbers = Array.from(
    new Set([...weeks.map((w) => w.number), ...(publishedWeeks ?? []).map((w) => w.number)]),
  ).sort((a, b) => a - b)
  const draftByNumber = new Map(weeks.map((w) => [w.number, w]))

  return (
    <section className="rounded-2xl bg-background-secondary p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-sm font-bold text-foreground">Semanas</h3>
        {publishedWeeks && (
          <p className="text-[11px] text-foreground-muted">
            Cada célula: <span className="text-foreground">rascunho</span> · publicada v{version}. Diferenças em destaque.
          </p>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] font-bold uppercase tracking-wide text-foreground-muted">
              <th scope="col" className="py-2 pr-3">Sem.</th>
              <th scope="col" className="py-2 pr-3">Tipo</th>
              {METRICS.map((m) => (
                <th key={m.key} scope="col" className="py-2 pr-3 text-right">
                  {m.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {numbers.map((n) => {
              const d = draftByNumber.get(n)
              const p = publishedByNumber.get(n)
              const isOpen = open.has(n)
              const typeDiffers = publishedWeeks && d?.type !== p?.type
              return (
                <Fragment key={n}>
                  <tr
                    onClick={() => toggle(n)}
                    className="cursor-pointer border-t border-border/40 hover:bg-background-tertiary/40"
                  >
                    <td className="py-2.5 pr-3 font-semibold text-foreground">
                      <span className="inline-flex items-center gap-1">
                        {isOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                        {n}
                      </span>
                    </td>
                    <td className={cn('py-2.5 pr-3', typeDiffers ? 'text-accent' : 'text-foreground-muted')}>
                      {d ? d.label || WEEK_TYPE_LABELS[d.type] : '—'}
                      {typeDiffers && p && (
                        <span className="ml-1.5 text-[11px] text-foreground-muted line-through">
                          {p.label || WEEK_TYPE_LABELS[p.type]}
                        </span>
                      )}
                    </td>
                    {METRICS.map((m) => {
                      const dv = d?.[m.key]
                      const pv = p?.[m.key]
                      const differs = publishedWeeks !== null && dv !== pv
                      return (
                        <td
                          key={m.key}
                          className={cn('py-2.5 pr-3 text-right tabular-nums', differs && 'bg-accent/[0.07]')}
                        >
                          <span className={cn('font-semibold', differs ? 'text-accent' : 'text-foreground')}>
                            {dv === undefined ? '—' : m.fmt(dv)}
                          </span>
                          {publishedWeeks && (
                            <span className={cn('ml-1.5 text-[11px]', differs ? 'text-foreground-muted' : 'text-foreground-muted/50')}>
                              {pv === undefined ? '—' : m.fmt(pv)}
                            </span>
                          )}
                        </td>
                      )
                    })}
                  </tr>
                  {isOpen && (
                    <tr>
                      <td colSpan={2 + METRICS.length} className="pb-4">
                        <div className={cn('grid gap-3 pt-1', publishedWeeks && 'md:grid-cols-2')}>
                          <WorkoutList title="Rascunho" workouts={d?.workouts ?? []} />
                          {publishedWeeks && (
                            <WorkoutList title={`Publicada v${version ?? ''}`} workouts={p?.workouts ?? []} muted />
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function WorkoutList({ title, workouts, muted }: { title: string; workouts: Workout[]; muted?: boolean }) {
  return (
    <div className={cn('rounded-xl bg-background-tertiary/50 p-3', muted && 'opacity-80')}>
      <p className={cn(labelCls, 'mb-2')}>{title}</p>
      {workouts.length === 0 ? (
        <p className="text-xs text-foreground-muted">Sem treinos nesta semana.</p>
      ) : (
        <ul className="space-y-2.5">
          {[...workouts]
            .sort((a, b) => a.order - b.order)
            .map((w) => (
              <li key={`${w.order}-${w.type}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className={cn('text-sm font-bold', w.hard ? 'text-amber-400' : 'text-foreground')}>
                    {w.order}. {w.title}
                  </p>
                  <span className="shrink-0 text-[11px] tabular-nums text-foreground-muted">
                    {w.minutes} min · {formatKm(w.km)} km
                  </span>
                </div>
                <p className="mt-0.5 whitespace-pre-line text-xs leading-relaxed text-foreground-muted">{w.howTo}</p>
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}
