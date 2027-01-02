'use client'

import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Loader2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCheckin } from '../hooks/usePlano'
import { formatDayMonth } from '../utils/plano'
import type { CheckinResponse } from '../types/plano.types'

interface CheckinCardProps {
  // Week being checked in; omitted = the API picks the last finished week
  semana?: number
  prazo?: string
  onClose?: () => void
}

const MAX_OBS = 500

function dorLabel(n: number): string {
  if (n === 0) return 'Sem dor'
  if (n <= 3) return 'Dor leve'
  if (n <= 6) return 'Dor moderada'
  return 'Dor forte'
}

function YesNo({
  value,
  onChange,
  danger,
}: {
  value: boolean | null
  onChange: (v: boolean) => void
  danger?: boolean
}) {
  return (
    <div className="flex gap-2">
      {[true, false].map((v) => (
        <button
          key={String(v)}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={cn(
            'min-h-[44px] flex-1 rounded-xl text-sm font-bold transition-colors',
            value === v
              ? v && danger
                ? 'bg-[#E11D48] text-white'
                : 'bg-accent text-background'
              : 'bg-background-tertiary text-foreground-muted hover:text-foreground'
          )}
        >
          {v ? 'Sim' : 'Não'}
        </button>
      ))}
    </div>
  )
}

// Check-in semanal — feeds the rule that decides next week. An alarm sign
// or pain at/above the method's limit opens a clinical triage case.
export function CheckinCard({ semana, prazo, onClose }: CheckinCardProps) {
  const { enviar, isSending, error } = useCheckin()
  const [dorMax, setDorMax] = useState<number | null>(null)
  const [dorMudou, setDorMudou] = useState<boolean | null>(null)
  const [esforcoAcima, setEsforcoAcima] = useState<boolean | null>(null)
  const [sinalAlarme, setSinalAlarme] = useState<boolean | null>(null)
  const [treinosFeitos, setTreinosFeitos] = useState('')
  const [observacao, setObservacao] = useState('')
  const [resultado, setResultado] = useState<CheckinResponse | null>(null)

  const canSubmit = dorMax !== null && dorMudou !== null && esforcoAcima !== null && sinalAlarme !== null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit) return
    const feitos = treinosFeitos.trim() === '' ? undefined : Number(treinosFeitos)
    try {
      const res = await enviar({
        ...(semana !== undefined ? { semana } : {}),
        dorMax,
        dorMudouOuPersistiu: dorMudou,
        esforcoAcima,
        sinalAlarme,
        ...(feitos !== undefined && Number.isFinite(feitos) ? { treinosFeitos: feitos } : {}),
        ...(observacao.trim() ? { observacao: observacao.trim() } : {}),
      })
      setResultado(res)
    } catch (err) {
      console.error('Error sending checkin:', err)
    }
  }

  if (resultado) {
    if (resultado.triagemAberta) {
      return (
        <div role="alert" className="rounded-2xl bg-[rgba(225,29,72,0.1)] p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-[#E11D48]" />
            <div className="space-y-2">
              <p className="font-display text-base font-bold text-foreground">Sua corrida está pausada</p>
              <p className="text-sm leading-relaxed text-foreground">{resultado.mensagem}</p>
              <p className="text-sm leading-relaxed text-foreground-muted">
                O responsável técnico vai revisar o seu caso antes de você voltar a treinar. A RunMind não presta
                atendimento clínico: se o sintoma for forte ou não passar, procure um médico.
              </p>
            </div>
          </div>
        </div>
      )
    }
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-accent-dim p-5">
        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-foreground">Check-in da semana {resultado.semana} registrado</p>
          <p className="mt-1 text-sm leading-relaxed text-foreground-muted">{resultado.mensagem}</p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Fechar" className="text-foreground-muted hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-background-secondary p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-base font-bold text-foreground">
            Check-in {semana !== undefined ? `da semana ${semana}` : 'da semana'}
          </p>
          <p className="mt-1 text-sm text-foreground-muted">
            Suas respostas decidem a próxima semana.{prazo ? ` Responda até ${formatDayMonth(prazo)}.` : ''}
          </p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} aria-label="Fechar check-in" className="text-foreground-muted hover:text-foreground">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold text-foreground">Qual foi a maior dor que você sentiu correndo nesta semana?</p>
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11" role="radiogroup" aria-label="Dor máxima de 0 a 10">
          {Array.from({ length: 11 }).map((_, n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={dorMax === n}
              onClick={() => setDorMax(n)}
              className={cn(
                'min-h-[44px] rounded-xl text-sm font-bold tabular-nums transition-colors',
                dorMax === n
                  ? n >= 7
                    ? 'bg-[#E11D48] text-white'
                    : n >= 4
                      ? 'bg-amber-500 text-background'
                      : 'bg-accent text-background'
                  : 'bg-background-tertiary text-foreground-muted hover:text-foreground'
              )}
            >
              {n}
            </button>
          ))}
        </div>
        <div className="flex justify-between text-[11px] text-foreground-muted">
          <span>0 = sem dor</span>
          <span className="font-bold text-foreground">{dorMax !== null ? `${dorMax} · ${dorLabel(dorMax)}` : ''}</span>
          <span>10 = pior dor possível</span>
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold text-foreground">A dor mudou seu jeito de correr ou veio 2 semanas seguidas?</p>
        <YesNo value={dorMudou} onChange={setDorMudou} />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold text-foreground">2 ou mais treinos ficaram acima do esforço previsto?</p>
        <YesNo value={esforcoAcima} onChange={setEsforcoAcima} />
      </div>

      <div className="space-y-2">
        <p className="text-sm font-bold text-foreground">Teve dor no peito, desmaio ou falta de ar fora do normal?</p>
        <YesNo value={sinalAlarme} onChange={setSinalAlarme} danger />
        <p
          className={cn(
            'flex items-start gap-2 rounded-xl px-3 py-2 text-xs leading-relaxed',
            sinalAlarme ? 'bg-[rgba(225,29,72,0.12)] font-bold text-foreground' : 'bg-background-tertiary text-foreground-muted'
          )}
        >
          <AlertTriangle className={cn('mt-0.5 h-3.5 w-3.5 shrink-0', sinalAlarme && 'text-[#E11D48]')} />
          Se teve algum desses sinais, pare de correr e procure atendimento médico agora. Não espere o check-in.
        </p>
      </div>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-foreground">Quantos treinos você fez? (opcional)</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={7}
          value={treinosFeitos}
          onChange={(e) => setTreinosFeitos(e.target.value)}
          className="w-24 rounded-xl bg-background-tertiary px-3 py-2.5 text-base text-foreground outline-none ring-1 ring-transparent focus:ring-accent"
        />
      </label>

      <label className="block space-y-2">
        <span className="text-sm font-bold text-foreground">Quer contar algo? (opcional)</span>
        <textarea
          value={observacao}
          maxLength={MAX_OBS}
          onChange={(e) => setObservacao(e.target.value)}
          rows={3}
          placeholder="Ex.: senti o joelho no longão, mas passou no dia seguinte"
          className="w-full resize-y rounded-xl bg-background-tertiary p-3 text-sm text-foreground placeholder:text-foreground-muted outline-none ring-1 ring-transparent focus:ring-accent"
        />
        <span className="block text-right text-[11px] text-foreground-muted">
          {observacao.length}/{MAX_OBS}
        </span>
      </label>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={!canSubmit || isSending}
        className="flex min-h-[48px] w-full items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-sm font-bold text-background transition-all hover:opacity-90 disabled:opacity-50"
      >
        {isSending && <Loader2 className="h-4 w-4 animate-spin" />}
        {isSending ? 'Enviando...' : 'Enviar check-in'}
      </button>
    </form>
  )
}
