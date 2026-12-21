'use client'

import { useState } from 'react'
import { AlertTriangle, Check, Loader2, SkipForward } from 'lucide-react'
import { useReportSinal } from '@/features/triage'
import type { DiaTreino, SemanaTreino } from '../types/myGroup.types'
import { DOW, typeMeta } from '../utils/workoutType'

interface GroupCalendarProps {
  semanas: SemanaTreino[]
}

function todayISODate(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// The plan carries every week, but the corredor should only ever see the
// one they're currently in — never the full multi-week plan at once. If
// today falls between plan weeks (e.g. the plan hasn't caught up yet),
// this falls forward to the next upcoming week, and finally to the last
// week if the whole plan is already in the past.
function findCurrentWeek(ordered: SemanaTreino[]): SemanaTreino | undefined {
  const today = todayISODate()
  for (const semana of ordered) {
    const lastDated = [...semana.dias].reverse().find((d) => d.data)
    if (lastDated?.data && lastDated.data >= today) return semana
  }
  return ordered[ordered.length - 1]
}

function findTodayDayIndex(dias: DiaTreino[]): number {
  const today = todayISODate()
  const idx = dias.findIndex((d) => d.data === today)
  return idx >= 0 ? idx : 0
}

function isToday(d: DiaTreino): boolean {
  return d.data === todayISODate()
}

export function GroupCalendar({ semanas }: GroupCalendarProps) {
  const ordered = [...semanas].sort((a, b) => a.numero - b.numero)
  const semana = findCurrentWeek(ordered)
  const dias = semana?.dias ?? []
  const concluidos = dias.filter((d) => d.concluido).length

  const [dayIndex, setDayIndex] = useState<number | null>(() => findTodayDayIndex(dias))
  const [panelOpen, setPanelOpen] = useState(false)
  const [note, setNote] = useState('')
  const [justReportedKey, setJustReportedKey] = useState<string | null>(null)
  const { reportSinal, reportedCase, isReporting, reportError, reset } = useReportSinal()

  const day = dayIndex !== null ? dias[dayIndex] : null
  const dayKey = `${semana?.numero}-${dayIndex}`
  const justReported = justReportedKey === dayKey ? reportedCase : null

  // Toggling the same stop closes it — otherwise the trail always has
  // exactly one expanded stop (today's, on first load).
  function selectDay(index: number) {
    setDayIndex((prev) => (prev === index ? null : index))
    setPanelOpen(false)
    setNote('')
    reset()
  }

  function submitSinal() {
    if (!day || dayIndex === null) return
    const contexto = `Semana ${semana?.numero} · ${DOW[dayIndex]} (${day.titulo}): ${note.trim() || 'sem detalhes informados'}`
    reportSinal(contexto, {
      onSuccess: () => {
        setJustReportedKey(dayKey)
        setPanelOpen(false)
        setNote('')
      },
    })
  }

  return (
    <div className="bg-background-secondary border border-border rounded-2xl p-5">
      <div className="flex items-baseline justify-between mb-4">
        <p className="font-display text-base font-bold text-foreground">
          Semana {semana?.numero ?? ''}
        </p>
        <p className="text-[11px] font-bold text-foreground-muted">
          {concluidos} de {dias.length} concluídos
        </p>
      </div>

      <div className="relative">
        <div
          aria-hidden
          className="absolute left-4 top-2 bottom-2 w-px"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, var(--border) 0 6px, transparent 6px 11px)',
          }}
        />

        {dias.map((d, i) => {
          const meta = typeMeta(d.tipo)
          const today = isToday(d)
          const open = dayIndex === i

          return (
            <div key={i} className="relative py-2.5">
              <button
                type="button"
                onClick={() => selectDay(i)}
                className="relative z-10 flex w-full items-center gap-3.5 text-left"
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 bg-background"
                  style={{
                    borderColor: d.concluido ? 'var(--accent)' : today ? 'var(--accent)' : 'var(--border)',
                    background: d.concluido ? 'var(--accent)' : 'var(--background)',
                    boxShadow: today && !d.concluido ? '0 0 0 4px var(--accent-dim)' : undefined,
                  }}
                >
                  {d.concluido ? (
                    <Check className="h-3.5 w-3.5 text-background" strokeWidth={3} />
                  ) : (
                    <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} />
                  )}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-wide text-foreground-muted">
                      {DOW[i]}
                      {today ? ' · HOJE' : ''}
                    </span>
                    <span className="shrink-0 text-[11px] font-bold text-foreground-muted">{d.km || '—'}</span>
                  </span>
                  <span className="mt-0.5 block font-display text-sm font-bold text-foreground">{d.titulo}</span>
                </span>
              </button>

              {open && (
                <div className="mt-2.5 pl-[46px] pb-1">
                  {d.ajustadoMotivo && (
                    <div className="mb-2 rounded-lg bg-[rgba(245,158,11,0.1)] px-3 py-2 text-[12px] leading-relaxed text-foreground">
                      <span className="font-bold">Ajustado pela Kili: </span>
                      {d.ajustadoMotivo}
                    </div>
                  )}

                  <p className="text-[13px] leading-relaxed text-foreground-muted">{d.descricao}</p>

                  {d.concluido ? (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-accent-dim px-3 py-2 text-[13px] font-bold text-foreground">
                      <Check className="h-4 w-4 text-accent" strokeWidth={3} />
                      Concluído — sincronizado do Strava
                    </div>
                  ) : d.pulado ? (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-background px-3 py-2 text-[13px] font-bold text-foreground-muted">
                      <SkipForward className="h-4 w-4" />
                      Você marcou esse treino como pulado
                    </div>
                  ) : (
                    !justReported && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => setPanelOpen((v) => !v)}
                          className="flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-bold transition-colors"
                          style={{ borderColor: 'rgba(225,29,72,0.3)', color: '#E11D48' }}
                        >
                          <AlertTriangle className="h-4 w-4" />
                          Senti dor / lesão
                        </button>
                      </div>
                    )
                  )}

                  {justReported && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-[rgba(225,29,72,0.08)] p-3 text-[13px] leading-relaxed text-foreground">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
                      <span>
                        {justReported.status === 'restrito' ? (
                          <>
                            Seu treino foi pausado até o responsável técnico revisar esse sinal — ele é do tipo que
                            não tratamos automaticamente. A Runmind não presta atendimento clínico; isso não
                            substitui avaliação médica.
                          </>
                        ) : (
                          <>
                            Registrado — a Kili já reduziu a intensidade dos próximos dias enquanto o responsável
                            técnico revisa. A Runmind não presta atendimento clínico; isso não substitui avaliação
                            médica.
                          </>
                        )}
                      </span>
                    </div>
                  )}

                  {panelOpen && !justReported && (
                    <div
                      className="mt-3 rounded-xl border p-3"
                      style={{ background: 'rgba(225,29,72,0.06)', borderColor: 'rgba(225,29,72,0.25)' }}
                    >
                      <p className="text-[13px] leading-relaxed text-foreground">
                        Conta rapidamente o que você sentiu (onde dói, desde quando, se foi durante ou fora do
                        treino).
                      </p>
                      <textarea
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Ex: dor no joelho direito ao final do treino de hoje..."
                        className="mt-2 w-full min-h-[4.5rem] rounded-lg border bg-background p-2.5 text-sm text-foreground outline-none"
                        style={{ borderColor: 'rgba(225,29,72,0.3)' }}
                      />
                      <p className="mt-1.5 text-[11px] text-foreground-muted">
                        A Runmind não presta atendimento clínico; isso não substitui avaliação médica.
                      </p>
                      {reportError && <p className="mt-1.5 text-[12px] text-[#E11D48]">{reportError}</p>}
                      <button
                        type="button"
                        onClick={submitSinal}
                        disabled={isReporting}
                        className="mt-2 flex items-center gap-1.5 self-end rounded-lg px-3 py-1.5 text-[13px] font-bold text-white disabled:opacity-60"
                        style={{ background: '#E11D48' }}
                      >
                        {isReporting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Enviar para a Kili
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
