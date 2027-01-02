'use client'

import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckCircle2,
  Circle,
  Loader2,
  SkipForward,
  Timer,
  Hourglass,
  X,
  Zap,
} from 'lucide-react'
import { useReportSinal } from '@/features/triage'
import { cn } from '@/lib/utils'
import { useSkipDia } from '../hooks/useSkipDia'
import { useUpdatePlanData } from '../hooks/usePlan'
import type { SemanaTreino } from '../types/myGroup.types'
import {
  DAY_STATUS_LABELS,
  dayStatusDetail,
  deriveDays,
  formatKmNumber,
  kmLabel,
  kmValue,
  type DayStatus,
  type DayView,
} from '../utils/dayStatus'
import { formatDayMonth } from '../utils/plan'
import { DOW, typeMeta } from '../utils/workoutType'

interface CurrentWeekProps {
  semana: SemanaTreino
  groupLabel?: string
  distance?: string
  totalWeeks?: number
  // Set before the plan starts: "Seu plano começa na segunda, 04/01."
  startsOn?: string
  // The week's km from the calculator (the days carry rounded values).
  plannedKm?: number
}

// The current week only, like the app's Plan tab (G6): a header card with
// the week, the group, the progress and the Monday-to-Sunday strip, then
// the 7 days as a trail. A click opens the day (G7), with "Pular" and
// "Senti dor / lesão". The plan is decided week by week, so later weeks
// are never shown.
export function CurrentWeek({ semana, groupLabel, distance, totalWeeks, startsOn, plannedKm }: CurrentWeekProps) {
  const days = deriveDays(semana.dias)
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const [retestOpen, setRetestOpen] = useState(false)
  const open = openIndex !== null ? days[openIndex] : null

  return (
    <div className="space-y-2">
      <WeekHeader
        semana={semana}
        days={days}
        groupLabel={groupLabel}
        distance={distance}
        totalWeeks={totalWeeks}
        startsOn={startsOn}
        plannedKm={plannedKm}
        onOpen={setOpenIndex}
        onRetest={() => setRetestOpen(true)}
      />

      <ol className="pt-2">
        {days.map((v, n) => (
          <DayRow key={v.index} view={v} first={n === 0} last={n === days.length - 1} onOpen={() => setOpenIndex(v.index)} />
        ))}
      </ol>

      {open && <DayDialog view={open} weekNumber={semana.numero} onClose={() => setOpenIndex(null)} />}
      {retestOpen && <RetestDialog onClose={() => setRetestOpen(false)} />}
    </div>
  )
}

// ---- header -----------------------------------------------------------------

function WeekHeader({
  semana,
  days,
  groupLabel,
  distance,
  totalWeeks,
  startsOn,
  plannedKm,
  onOpen,
  onRetest,
}: {
  semana: SemanaTreino
  days: DayView[]
  groupLabel?: string
  distance?: string
  totalWeeks?: number
  startsOn?: string
  plannedKm?: number
  onOpen: (index: number) => void
  onRetest: () => void
}) {
  // Rest days do not count as workouts.
  const workouts = days.filter((v) => v.dia.tipo !== 'descanso')
  const done = workouts.filter((v) => v.status === 'concluido')
  const sum = (vs: DayView[]) => vs.reduce((t, v) => t + (kmValue(v.dia.km) ?? 0), 0)
  const kmPlanned = plannedKm ?? sum(workouts)
  const kmDone = sum(done)
  const progress = workouts.length === 0 ? 0 : done.length / workouts.length
  const chips = [groupLabel, distance, totalWeeks ? `Semana ${semana.numero} de ${totalWeeks}` : undefined].filter(
    (c): c is string => Boolean(c && c.trim())
  )

  return (
    <div className="rounded-3xl bg-background-secondary px-5 pb-3 pt-5">
      <h2 className="font-display text-[26px] font-bold leading-tight text-foreground">Semana {semana.numero}</h2>
      {chips.length > 0 && (
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {chips.map((c) => (
            <span key={c} className="rounded-full bg-background-tertiary px-2.5 py-1 text-xs font-semibold text-foreground">
              {c}
            </span>
          ))}
        </div>
      )}
      {startsOn && (
        <p className="mt-3 flex items-center gap-1.5 text-sm text-foreground-muted">
          <CalendarClock className="h-4 w-4 shrink-0" />
          Seu plano começa na segunda, {formatDayMonth(startsOn)}.
        </p>
      )}

      {workouts.length > 0 && (
        <>
          <div className="mt-5 grid grid-cols-2 items-end gap-3">
            <Stat value={`${done.length}/${workouts.length}`} label={`${done.length} de ${workouts.length} treinos`} />
            {kmPlanned > 0 && (
              <Stat
                value={formatKmNumber(kmDone)}
                unit="km"
                label={`${formatKmNumber(kmDone)} de ${formatKmNumber(kmPlanned)} km`}
              />
            )}
          </div>
          <div
            className="mt-3 h-2 overflow-hidden rounded-full bg-background-tertiary"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={workouts.length}
            aria-valuenow={done.length}
            aria-label="Treinos feitos na semana"
          >
            <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${progress * 100}%` }} />
          </div>
        </>
      )}

      <div className="mt-5 grid grid-cols-7" aria-hidden>
        {days.map((v) => (
          <button
            key={v.index}
            type="button"
            tabIndex={-1}
            onClick={() => onOpen(v.index)}
            className="flex flex-col items-center gap-1.5 rounded-xl py-1 hover:bg-background-tertiary/60"
          >
            <span className={cn('text-[10.5px] font-bold tracking-wide', v.today ? 'text-accent' : 'text-foreground-muted')}>
              {DOW[v.index]}
            </span>
            <DayMark tipo={v.dia.tipo} done={v.status === 'concluido'} today={v.today} size={30} />
            <span className="text-xs font-semibold text-foreground">{v.dia.data ? Number(v.dia.data.slice(8, 10)) : ''}</span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onRetest}
        className="mt-1 flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-foreground-muted hover:text-foreground"
      >
        <Timer className="h-4 w-4" />
        Refazer o teste de 3 km
      </button>
    </div>
  )
}

function Stat({ value, unit, label }: { value: string; unit?: string; label: string }) {
  return (
    <div aria-label={label}>
      <p className="font-display text-[28px] font-bold leading-none tabular-nums text-foreground">
        {value}
        {unit && <span className="ml-1 text-sm font-semibold text-foreground-muted">{unit}</span>}
      </p>
      <p className="mt-1 text-xs text-foreground-muted">{label}</p>
    </div>
  )
}

// A filled green circle with a check when done, a glowing ring today, and
// the workout type's dot otherwise.
function DayMark({ tipo, done, today, size = 32 }: { tipo: string; done: boolean; today: boolean; size?: number }) {
  const meta = typeMeta(tipo)
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full border-2"
      style={{
        width: size,
        height: size,
        borderColor: done || today ? 'var(--accent)' : 'var(--border)',
        background: done ? 'var(--accent)' : 'var(--background)',
        boxShadow: today && !done ? '0 0 0 4px var(--accent-dim)' : undefined,
      }}
    >
      {done ? (
        <Check className="text-background" style={{ width: size * 0.5, height: size * 0.5 }} strokeWidth={3} />
      ) : (
        <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} />
      )}
    </span>
  )
}

function TypeChip({ tipo }: { tipo: string }) {
  const meta = typeMeta(tipo)
  return (
    <span className="rounded-full px-2 py-0.5 text-[11.5px] font-bold" style={{ background: meta.wash, color: meta.color }}>
      {meta.label}
    </span>
  )
}

const STATUS_ICONS: Record<DayStatus, typeof Circle> = {
  a_fazer: Circle,
  concluido: CheckCircle2,
  pulado: SkipForward,
  parcial: Hourglass,
  extra: Zap,
  readaptado: CalendarClock,
}

function StatusLine({ view, size = 'sm' }: { view: DayView; size?: 'sm' | 'md' }) {
  const Icon = STATUS_ICONS[view.status]
  const text = dayStatusDetail(view) ?? DAY_STATUS_LABELS[view.status]
  return (
    <span className={cn('inline-flex items-center gap-1 text-foreground-muted', size === 'md' ? 'text-[13px]' : 'text-xs')}>
      <Icon className={size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'} />
      {text}
    </span>
  )
}

function minutesKm(v: DayView): string {
  const km = kmLabel(v.dia.km)
  const min = typeof v.dia.minutes === 'number' && v.dia.minutes > 0 ? `${v.dia.minutes} min` : ''
  if (km === '—') return min || '—'
  return min ? `${min} · ${km}` : km
}

// ---- the trail ------------------------------------------------------------

function DayRow({ view, first, last, onOpen }: { view: DayView; first: boolean; last: boolean; onOpen: () => void }) {
  const d = view.dia
  const muted = view.status === 'pulado'
  const showStatus = view.status !== 'a_fazer' && view.status !== 'concluido'
  const doneDetail = view.status === 'concluido' ? dayStatusDetail(view) : null

  return (
    <li className="relative">
      {/* The trail: a dotted line through each day's mark. */}
      <span
        aria-hidden
        className="absolute left-8 w-px"
        style={{
          top: first ? 26 : 0,
          bottom: last ? 'auto' : 0,
          height: last ? 26 : undefined,
          backgroundImage: 'repeating-linear-gradient(to bottom, var(--border) 0 5px, transparent 5px 10px)',
        }}
      />
      <button
        type="button"
        onClick={onOpen}
        aria-label={`${DOW[view.index]}: ${d.titulo}, ${dayStatusDetail(view) ?? DAY_STATUS_LABELS[view.status]}`}
        className="relative flex w-full gap-0 rounded-2xl text-left transition-colors hover:bg-background-secondary/60"
      >
        <span className="flex w-16 shrink-0 justify-center pt-2.5">
          <DayMark tipo={d.tipo} done={view.status === 'concluido'} today={view.today} />
        </span>
        <span className={cn('min-w-0 flex-1 pb-4 pr-4 pt-3', muted && 'opacity-55')}>
          <span className="flex items-center justify-between gap-2">
            <span className={cn('text-[11px] font-bold tracking-wide', view.today ? 'text-accent' : 'text-foreground-muted')}>
              {DOW[view.index]}
              {d.data ? ` · ${formatDayMonth(d.data)}` : ''}
              {view.today ? ' · HOJE' : ''}
            </span>
            <span className="shrink-0 font-display text-[13px] font-bold tabular-nums text-foreground-muted">{minutesKm(view)}</span>
          </span>
          <span className={cn('mt-1 block font-display text-base font-bold text-foreground', muted && 'line-through')}>{d.titulo}</span>
          <span className="mt-2 flex flex-wrap items-center gap-2">
            <TypeChip tipo={d.tipo} />
            {showStatus && <StatusLine view={view} />}
          </span>
          {doneDetail && <span className="mt-1.5 block text-xs text-foreground-muted">{doneDetail}</span>}
        </span>
      </button>
    </li>
  )
}

// ---- dialogs ----------------------------------------------------------------

function Dialog({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[90dvh] w-full overflow-y-auto rounded-t-3xl bg-background p-6 pb-8 md:max-w-md md:rounded-3xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-foreground-muted hover:bg-background-secondary hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>
        {children}
      </div>
    </div>
  )
}

function DayDialog({ view, weekNumber, onClose }: { view: DayView; weekNumber: number; onClose: () => void }) {
  const d = view.dia
  const meta = typeMeta(d.tipo)
  const km = kmValue(d.km)
  const { skipDia, isSkipping } = useSkipDia()
  const [confirmSkip, setConfirmSkip] = useState(false)
  const [skipError, setSkipError] = useState<string | null>(null)
  const [painOpen, setPainOpen] = useState(false)
  const [note, setNote] = useState('')
  const { reportSinal, reportedCase, isReporting, reportError } = useReportSinal()
  const canReport = Boolean(d.data) && d.tipo !== 'descanso'

  function skip() {
    setSkipError(null)
    skipDia(
      { semana: weekNumber, diaIndex: view.index },
      {
        onSuccess: onClose,
        onError: () => setSkipError('Não foi possível pular o treino.'),
      }
    )
  }

  function sendPain() {
    const context = `Semana ${weekNumber} · ${DOW[view.index]} (${d.titulo}): ${note.trim() || 'sem detalhes informados'}`
    reportSinal(context, { onSuccess: () => setPainOpen(false) })
  }

  return (
    <Dialog label={d.titulo} onClose={onClose}>
      <p className={cn('text-[11.5px] font-bold tracking-wide', view.today ? 'text-accent' : 'text-foreground-muted')}>
        {DOW[view.index]}
        {d.data ? ` · ${formatDayMonth(d.data)}` : ''}
        {view.today ? ' · HOJE' : ''}
      </p>
      <h3 className="mt-1.5 pr-10 font-display text-2xl font-bold leading-tight text-foreground">{d.titulo}</h3>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <TypeChip tipo={d.tipo} />
        <StatusLine view={view} size="md" />
      </div>

      {km !== null && (
        <p className="mt-5 font-display text-[40px] font-bold leading-none" style={{ color: meta.color }}>
          {formatKmNumber(km)}
          <span className="ml-1 text-base font-semibold text-foreground-muted">km</span>
          {typeof d.minutes === 'number' && d.minutes > 0 && (
            <span className="ml-3 text-base font-semibold text-foreground-muted">{d.minutes} min</span>
          )}
        </p>
      )}

      {view.status === 'readaptado' && (
        <div className="mt-4 space-y-1 rounded-2xl bg-[rgba(245,158,11,0.12)] p-3.5 text-[13px] leading-relaxed text-foreground">
          {d.planejadoTitulo && (
            <p>
              <span className="font-bold">Planejado: </span>
              <span className="text-foreground-muted line-through">
                {d.planejadoTitulo}
                {d.planejadoKm ? ` · ${kmLabel(d.planejadoKm)}` : ''}
              </span>
            </p>
          )}
          <p>
            <span className="font-bold">Ajustado para: </span>
            {d.titulo}
            {d.km ? ` · ${kmLabel(d.km)}` : ''}
          </p>
          {d.ajustadoMotivo && <p className="text-foreground-muted">Motivo: {d.ajustadoMotivo}</p>}
        </div>
      )}

      {d.descricao && <p className="mt-4 text-[15px] leading-relaxed text-foreground-muted">{d.descricao}</p>}

      {view.status === 'concluido' && (
        <div className="mt-4 flex items-center gap-2 rounded-2xl bg-accent-dim p-3.5 text-sm font-bold text-foreground">
          <Check className="h-4 w-4 text-accent" strokeWidth={3} />
          {['Concluído', dayStatusDetail(view)].filter(Boolean).join(' · ')}
        </div>
      )}

      {reportedCase && (
        <div className="mt-4 flex items-start gap-2 rounded-2xl bg-[rgba(225,29,72,0.08)] p-3.5 text-[13px] leading-relaxed text-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
          <span>
            {reportedCase.status === 'restrito'
              ? 'Seu treino foi pausado até o responsável técnico revisar esse sinal. A Runmind não presta atendimento clínico; isso não substitui avaliação médica.'
              : 'Registrado. A Kili já reduziu a intensidade dos próximos dias enquanto o responsável técnico revisa. A Runmind não presta atendimento clínico; isso não substitui avaliação médica.'}
          </span>
        </div>
      )}

      <div className="mt-6 space-y-2">
        {view.canSkip &&
          (confirmSkip ? (
            <div className="rounded-2xl bg-background-secondary p-4">
              <p className="text-sm font-bold text-foreground">Pular este treino?</p>
              <p className="mt-1 text-sm text-foreground-muted">O treino fica marcado como pulado e o plano segue.</p>
              {skipError && <p className="mt-2 text-sm text-[#E11D48]">{skipError}</p>}
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={skip}
                  disabled={isSkipping}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-foreground px-4 text-sm font-bold text-background disabled:opacity-60"
                >
                  {isSkipping && <Loader2 className="h-4 w-4 animate-spin" />}
                  Pular
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmSkip(false)}
                  className="min-h-[44px] flex-1 rounded-full bg-background-tertiary px-4 text-sm font-bold text-foreground"
                >
                  Cancelar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmSkip(true)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-background-secondary text-sm font-bold text-foreground hover:bg-background-tertiary"
            >
              <SkipForward className="h-4 w-4" />
              Pular
            </button>
          ))}

        {canReport &&
          !reportedCase &&
          (painOpen ? (
            <div className="rounded-2xl bg-[rgba(225,29,72,0.06)] p-4">
              <p className="text-[13px] leading-relaxed text-foreground">
                Conta rapidamente o que você sentiu: onde dói, desde quando, se foi durante ou fora do treino.
              </p>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                maxLength={500}
                placeholder="Ex.: dor no joelho direito ao final do treino de hoje…"
                className="mt-2 min-h-[4.5rem] w-full rounded-xl bg-background p-2.5 text-sm text-foreground outline-none ring-1 ring-[rgba(225,29,72,0.3)] focus:ring-2"
              />
              <p className="mt-1.5 text-[11px] text-foreground-muted">
                A Runmind não presta atendimento clínico; isso não substitui avaliação médica.
              </p>
              {reportError && <p className="mt-1.5 text-[12px] text-[#E11D48]">{reportError}</p>}
              <button
                type="button"
                onClick={sendPain}
                disabled={isReporting}
                className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-[#E11D48] px-4 text-sm font-bold text-white disabled:opacity-60"
              >
                {isReporting && <Loader2 className="h-4 w-4 animate-spin" />}
                Enviar para a Kili
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setPainOpen(true)}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full text-sm font-bold text-[#E11D48] ring-1 ring-[rgba(225,29,72,0.4)] hover:bg-[rgba(225,29,72,0.06)]"
            >
              <AlertTriangle className="h-4 w-4" />
              Senti dor / lesão
            </button>
          ))}
      </div>
    </Dialog>
  )
}

function RetestDialog({ onClose }: { onClose: () => void }) {
  const [minutes, setMinutes] = useState('')
  const [seconds, setSeconds] = useState('')
  const { updateData, isSaving, error } = useUpdatePlanData()
  const m = Number(minutes)
  const s = Number(seconds || 0)
  const total = m * 60 + s
  const valid = minutes !== '' && Number.isInteger(m) && Number.isInteger(s) && s >= 0 && s <= 59 && total >= 7 * 60 && total <= 60 * 60

  async function save() {
    if (!valid) return
    try {
      await updateData({ test3kmSeconds: total })
      onClose()
    } catch {
      // error shown below
    }
  }

  const input =
    'w-20 rounded-2xl bg-background-secondary px-2 py-3 text-center font-display text-[28px] font-bold text-foreground outline-none focus:ring-2 focus:ring-accent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'

  return (
    <Dialog label="Refazer o teste de 3 km" onClose={onClose}>
      <h3 className="pr-10 font-display text-xl font-bold text-foreground">Novo teste de 3 km</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-foreground-muted">
        Corra 3 km no seu ritmo mais forte e informe o tempo. Seus ritmos são recalculados e o plano recomeça nesta semana.
      </p>
      <div className="mt-5 flex items-end justify-center gap-2">
        <label className="flex flex-col items-center gap-1.5">
          <input
            type="number"
            inputMode="numeric"
            min={7}
            max={60}
            value={minutes}
            onChange={(e) => setMinutes(e.target.value)}
            placeholder="00"
            className={input}
          />
          <span className="text-[10px] font-semibold uppercase tracking-wide text-foreground-muted">Minutos</span>
        </label>
        <span className="pb-8 font-display text-3xl font-bold text-foreground-muted">:</span>
        <label className="flex flex-col items-center gap-1.5">
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={59}
            value={seconds}
            onChange={(e) => setSeconds(e.target.value)}
            placeholder="00"
            className={input}
          />
          <span className="text-[10px] font-semibold uppercase tracking-wide text-foreground-muted">Segundos</span>
        </label>
      </div>
      {minutes !== '' && !valid && (
        <p className="mt-3 text-center text-sm text-[#E11D48]">Informe um tempo entre 7 e 60 minutos.</p>
      )}
      {error && <p className="mt-3 text-center text-sm text-[#E11D48]">{error}</p>}
      <button
        type="button"
        onClick={save}
        disabled={!valid || isSaving}
        className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full bg-accent text-sm font-bold text-background disabled:opacity-50"
      >
        {isSaving && <Loader2 className="h-4 w-4 animate-spin" />}
        Salvar e recalcular o plano
      </button>
    </Dialog>
  )
}
