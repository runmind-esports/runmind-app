'use client'

import { useState } from 'react'
import { AlertTriangle, Check, Loader2, SkipForward } from 'lucide-react'
import { useReportSinal } from '@/features/triage'
import type { SemanaTreino } from '../types/myGroup.types'
import { DOW, TYPE_META, typeMeta } from '../utils/workoutType'
import { useSkipDia } from '../hooks/useSkipDia'

interface GroupCalendarProps {
  semanas: SemanaTreino[]
}

export function GroupCalendar({ semanas }: GroupCalendarProps) {
  const ordered = [...semanas].sort((a, b) => a.numero - b.numero)
  const [weekIndex, setWeekIndex] = useState(0)
  const [dayIndex, setDayIndex] = useState<number | null>(0)
  const [panelOpen, setPanelOpen] = useState(false)
  const [note, setNote] = useState('')
  const [justReportedKey, setJustReportedKey] = useState<string | null>(null)
  const { reportSinal, reportedCase, isReporting, reportError, reset } = useReportSinal()
  const { skipDia, isSkipping } = useSkipDia()

  const semana = ordered[weekIndex]
  const dias = semana?.dias ?? []
  const day = dayIndex !== null ? dias[dayIndex] : null
  const dayKey = `${semana?.numero}-${dayIndex}`
  const justReported = justReportedKey === dayKey ? reportedCase : null

  function selectWeek(index: number) {
    setWeekIndex(index)
    setDayIndex(0)
    setPanelOpen(false)
    reset()
  }

  function selectDay(index: number) {
    setDayIndex(index)
    setPanelOpen(false)
    reset()
  }

  function submitSinal() {
    if (!day || dayIndex === null) return
    const contexto = `Semana ${semana.numero} · ${DOW[dayIndex]} (${day.titulo}): ${note.trim() || 'sem detalhes informados'}`
    reportSinal(contexto, {
      onSuccess: () => {
        setJustReportedKey(dayKey)
        setPanelOpen(false)
        setNote('')
      },
    })
  }

  function handleSkip() {
    if (dayIndex === null || !semana) return
    skipDia({ semana: semana.numero, diaIndex: dayIndex })
  }

  return (
    <div className="space-y-5">
      <div className="bg-background-secondary border border-border rounded-2xl p-5">
        <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-3">
          Calendário de treino
        </p>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          {ordered.map((s, index) => {
            const firstType = s.dias.find((d) => d.tipo !== 'descanso')?.tipo ?? 'facil'
            const isActive = index === weekIndex
            return (
              <button
                key={s.numero}
                type="button"
                onClick={() => selectWeek(index)}
                className={`flex w-12 shrink-0 flex-col items-center gap-1 rounded-2xl border py-2 transition-colors ${
                  isActive ? 'border-foreground bg-foreground' : 'border-border bg-background'
                }`}
              >
                <span className={`text-[11px] font-bold ${isActive ? 'text-background' : 'text-foreground-muted'}`}>
                  S{s.numero}
                </span>
                <span className="h-[7px] w-[7px] rounded-full" style={{ background: typeMeta(firstType).color }} />
              </button>
            )
          })}
        </div>
        <p className="mt-2 text-sm text-foreground-muted">
          Semana {semana?.numero ?? '-'} de {ordered.length}
        </p>
      </div>

      <div className="bg-background-secondary border border-border rounded-2xl p-5">
        <div className="grid grid-cols-7 gap-1.5">
          {dias.map((d, i) => (
            <button
              key={i}
              type="button"
              onClick={() => selectDay(i)}
              className={`relative flex flex-col items-center gap-1 rounded-xl border bg-background px-1 py-2.5 transition-colors ${
                dayIndex === i ? 'border-foreground ring-2 ring-foreground/10' : 'border-border'
              } ${d.pulado && !d.concluido ? 'opacity-50' : ''}`}
            >
              {d.concluido && (
                <span className="absolute -right-1 -top-1 flex h-[15px] w-[15px] items-center justify-center rounded-full bg-accent">
                  <Check className="h-[9px] w-[9px] text-background" strokeWidth={3} />
                </span>
              )}
              <span className="text-[10px] font-bold text-foreground-muted">{DOW[i]}</span>
              <span className="h-2 w-2 rounded-full" style={{ background: typeMeta(d.tipo).color }} />
              <span className="text-[10px] font-bold text-foreground">{d.km || ''}</span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-3">
          {Object.values(TYPE_META).map((meta) => (
            <div key={meta.label} className="flex items-center gap-1.5 text-[11px] text-foreground-muted">
              <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} />
              {meta.label}
            </div>
          ))}
          <div className="flex items-center gap-1.5 text-[11px] text-foreground-muted">
            <span className="flex h-[14px] w-[14px] items-center justify-center rounded-full bg-accent">
              <Check className="h-[8px] w-[8px] text-background" strokeWidth={3} />
            </span>
            concluído (Strava)
          </div>
        </div>
      </div>

      {day && (
        <div className="bg-background-secondary border border-border rounded-2xl p-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-bold text-foreground-muted">
              {DOW[dayIndex ?? 0]} · Semana {semana?.numero}
              {day.data ? ` · ${new Date(day.data + 'T00:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}` : ''}
            </span>
            <span
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide"
              style={{ background: typeMeta(day.tipo).wash, color: typeMeta(day.tipo).color }}
            >
              <span className="h-[7px] w-[7px] rounded-full" style={{ background: typeMeta(day.tipo).color }} />
              {typeMeta(day.tipo).label}
            </span>
          </div>

          {day.ajustadoMotivo && (
            <div className="mt-2 rounded-lg bg-[rgba(245,158,11,0.1)] px-3 py-2 text-[12px] leading-relaxed text-foreground">
              <span className="font-bold">Ajustado pela Kili: </span>
              {day.ajustadoMotivo}
            </div>
          )}

          <p className="mt-2 font-display text-lg font-bold text-foreground">
            {day.titulo}
            {day.km ? ` · ${day.km}` : ''}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-foreground">{day.descricao}</p>

          {day.concluido ? (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-accent-dim px-3 py-2 text-[13px] font-bold text-foreground">
              <Check className="h-4 w-4 text-accent" strokeWidth={3} />
              Concluído — sincronizado do Strava
            </div>
          ) : day.pulado ? (
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-background px-3 py-2 text-[13px] font-bold text-foreground-muted">
              <SkipForward className="h-4 w-4" />
              Você marcou esse treino como pulado
            </div>
          ) : (
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSkip}
                disabled={isSkipping}
                className="flex items-center gap-1.5 rounded-xl border border-border bg-background px-3 py-2 text-[13px] font-bold text-foreground transition-colors disabled:opacity-60"
              >
                {isSkipping ? <Loader2 className="h-4 w-4 animate-spin" /> : <SkipForward className="h-4 w-4" />}
                Pular treino
              </button>

              {!justReported && (
                <button
                  type="button"
                  onClick={() => setPanelOpen((v) => !v)}
                  className="flex items-center gap-1.5 rounded-xl border px-3 py-2 text-[13px] font-bold transition-colors"
                  style={{ borderColor: 'rgba(225,29,72,0.3)', color: '#E11D48' }}
                >
                  <AlertTriangle className="h-4 w-4" />
                  Senti dor / lesão
                </button>
              )}
            </div>
          )}

          {justReported && (
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-[rgba(225,29,72,0.08)] p-3 text-[13px] leading-relaxed text-foreground">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#E11D48]" />
              <span>
                {justReported.status === 'restrito' ? (
                  <>
                    Seu treino foi pausado até o responsável técnico revisar esse sinal — ele é do tipo que não
                    tratamos automaticamente. A Runmind não presta atendimento clínico; isso não substitui avaliação
                    médica.
                  </>
                ) : (
                  <>
                    Registrado — a Kili já reduziu a intensidade dos próximos dias enquanto o responsável técnico
                    revisa. A Runmind não presta atendimento clínico; isso não substitui avaliação médica.
                  </>
                )}
              </span>
            </div>
          )}

          {panelOpen && !justReported && (
            <div className="mt-3 rounded-xl border p-3" style={{ background: 'rgba(225,29,72,0.06)', borderColor: 'rgba(225,29,72,0.25)' }}>
              <p className="text-[13px] leading-relaxed text-foreground">
                Conta rapidamente o que você sentiu (onde dói, desde quando, se foi durante ou fora do treino).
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
}
