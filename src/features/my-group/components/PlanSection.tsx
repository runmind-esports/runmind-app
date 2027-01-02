'use client'

import { useEffect, useMemo, useState } from 'react'
import { AlertTriangle, ChevronLeft, ChevronRight, ClipboardCheck, Flag, Info, Stethoscope, Timer, Zap } from 'lucide-react'
import { cn } from '@/lib/utils'
import { CheckinCard } from './CheckinCard'
import { PlanoDadosForm } from './PlanoDadosForm'
import { formatDayMonth, formatKm } from '../utils/plano'
import type { Perfil, PlanoResponse, Semana, Treino } from '../types/plano.types'

interface PlanoSectionProps {
  plano: PlanoResponse
}

// The runner's individual plan (GET /corredor/plano): status notices, the
// top card with group + pace zones, the weekly check-in and the week view.
export function PlanoSection({ plano }: PlanoSectionProps) {
  const [checkinOpen, setCheckinOpen] = useState(Boolean(plano.checkin?.pendente))

  // Opens itself when a check-in becomes due; closing is always manual so
  // the confirmation stays on screen after the refetch clears `pendente`.
  useEffect(() => {
    if (plano.checkin?.pendente) setCheckinOpen(true)
  }, [plano.checkin?.pendente])

  if (plano.status === 'sem_dados') {
    return (
      <div className="space-y-4">
        {plano.mensagem && <p className="text-sm text-foreground-muted">{plano.mensagem}</p>}
        <PlanoDadosForm faltando={plano.faltando ?? []} />
      </div>
    )
  }

  // checkinOpen keeps the card (and its result) on screen even when the
  // refetch after submitting flips the status, e.g. to suspenso on triage.
  const canCheckin = plano.status === 'ativo' || Boolean(plano.checkin?.pendente) || checkinOpen

  return (
    <div className="space-y-5">
      <StatusNotice plano={plano} />

      {plano.perfil && <PlanoTopCard plano={plano} perfil={plano.perfil} />}

      {canCheckin &&
        (checkinOpen ? (
          <CheckinCard
            semana={plano.checkin?.pendente ? plano.checkin.semana : undefined}
            prazo={plano.checkin?.pendente ? plano.checkin.prazo : undefined}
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

      {plano.semanas && plano.semanas.length > 0 && plano.status !== 'suspenso' && (
        <PlanoWeekView semanas={plano.semanas} semanaAtual={plano.semanaAtual} />
      )}
    </div>
  )
}

function StatusNotice({ plano }: { plano: PlanoResponse }) {
  if (plano.status === 'suspenso') {
    return (
      <div role="alert" className="rounded-2xl bg-[rgba(225,29,72,0.1)] p-5">
        <div className="flex items-start gap-3">
          <Stethoscope className="mt-0.5 h-6 w-6 shrink-0 text-[#E11D48]" />
          <div className="space-y-2">
            <p className="font-display text-base font-bold text-foreground">Corrida suspensa por segurança</p>
            {plano.mensagem && <p className="text-sm leading-relaxed text-foreground">{plano.mensagem}</p>}
            <p className="text-sm leading-relaxed text-foreground-muted">
              Não corra até o responsável técnico revisar o seu caso. A RunMind não presta atendimento clínico: em caso
              de dor no peito, desmaio ou falta de ar fora do normal, procure atendimento médico agora.
            </p>
          </div>
        </div>
      </div>
    )
  }

  if (plano.status === 'novo_teste') {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-[rgba(245,158,11,0.12)] p-5">
        <Timer className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
        <div className="space-y-1">
          <p className="text-sm font-bold text-foreground">Hora de refazer o teste de 3 km</p>
          {plano.mensagem && <p className="text-sm leading-relaxed text-foreground-muted">{plano.mensagem}</p>}
        </div>
      </div>
    )
  }

  if (plano.status === 'enviar_ao_treinador') {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-background-secondary p-5">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
        <div className="space-y-1">
          <p className="text-sm font-bold text-foreground">Seu plano vai ser montado pelo treinador</p>
          {plano.mensagem && <p className="text-sm leading-relaxed text-foreground-muted">{plano.mensagem}</p>}
        </div>
      </div>
    )
  }

  if (plano.status === 'concluido') {
    return (
      <div className="flex items-start gap-3 rounded-2xl bg-accent-dim p-5">
        <Flag className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
        <div className="space-y-1">
          <p className="text-sm font-bold text-foreground">Ciclo concluído</p>
          <p className="text-sm leading-relaxed text-foreground-muted">
            {plano.mensagem || 'Você terminou as semanas do seu plano. Parabéns!'}
          </p>
        </div>
      </div>
    )
  }

  return null
}

function PlanoTopCard({ plano, perfil }: { plano: PlanoResponse; perfil: Perfil }) {
  const r = perfil.ritmos
  const zonas = [
    { label: 'Leve', texto: r.leve.texto },
    { label: 'Limiar', texto: r.limiar.texto },
    { label: 'Tiros longos', texto: r.tirosLongos.texto },
    { label: 'Supramáxima', texto: r.supramaxima.texto },
  ]
  const semanaAtual = Math.min(Math.max(plano.semanaAtual, 0), plano.totalSemanas)

  return (
    <div className="rounded-2xl bg-background-secondary p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-foreground-muted">Seu grupo</p>
          <p className="font-display text-lg font-bold text-foreground">{perfil.grupoRotulo}</p>
        </div>
        <div className="text-right">
          <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-foreground-muted">Semana</p>
          <p className="font-display text-lg font-bold tabular-nums text-foreground">
            {plano.semanaAtual === 0 ? '—' : semanaAtual}
            <span className="text-sm text-foreground-muted"> / {plano.totalSemanas}</span>
          </p>
        </div>
      </div>

      {plano.semanaAtual === 0 && plano.inicio && (
        <p className="mt-1 text-xs text-foreground-muted">Seu plano começa na segunda, {formatDayMonth(plano.inicio)}.</p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-2">
        {zonas.map((z) => {
          const naoUsar = z.texto.trim().toLowerCase() === 'não usar'
          return (
            <div key={z.label} className="rounded-xl bg-background-tertiary/60 px-3 py-2.5">
              <p className="text-[10.5px] font-bold uppercase tracking-wide text-foreground-muted">{z.label}</p>
              <p className={cn('mt-0.5 text-sm font-bold tabular-nums', naoUsar ? 'text-foreground-muted' : 'text-foreground')}>
                {naoUsar ? 'não usar' : `${z.texto} /km`}
              </p>
            </div>
          )
        })}
      </div>
      {r.porEsforco && (
        <p className="mt-2 text-xs leading-relaxed text-foreground-muted">
          Como você caminhou no teste, treine pelo esforço: os ritmos acima são só uma referência.
        </p>
      )}

      {perfil.plano.texto && (
        <p className="mt-4 text-sm leading-relaxed text-foreground">{perfil.plano.texto}</p>
      )}
    </div>
  )
}

function PlanoWeekView({ semanas, semanaAtual }: { semanas: Semana[]; semanaAtual: number }) {
  const sorted = useMemo(() => [...semanas].sort((a, b) => a.numero - b.numero), [semanas])
  const initialIndex = useMemo(() => {
    const byFlag = sorted.findIndex((s) => s.atual)
    if (byFlag >= 0) return byFlag
    const byNumero = sorted.findIndex((s) => s.numero === semanaAtual)
    if (byNumero >= 0) return byNumero
    return semanaAtual > (sorted[sorted.length - 1]?.numero ?? 0) ? sorted.length - 1 : 0
  }, [sorted, semanaAtual])
  const [index, setIndex] = useState(initialIndex)

  useEffect(() => setIndex(initialIndex), [initialIndex])

  const semana = sorted[index]
  if (!semana) return null
  const treinos = [...semana.treinos].sort((a, b) => a.ordem - b.ordem)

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
            Semana {semana.numero}
            {semana.atual && <span className="ml-2 rounded-full bg-accent-dim px-2 py-0.5 text-[10px] font-bold text-accent">ATUAL</span>}
          </p>
          <p className="text-xs text-foreground-muted">
            {semana.inicio && semana.fim ? `${formatDayMonth(semana.inicio)} a ${formatDayMonth(semana.fim)} · ` : ''}
            {semana.rotulo}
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
        <span>{semana.volumeMin} min</span>
        <span>{formatKm(semana.km)} km</span>
        <span>
          {semana.sessoes} {semana.sessoes === 1 ? 'treino' : 'treinos'}
        </span>
      </div>

      {semana.decisao && (
        <div
          className={cn(
            'mt-4 rounded-xl px-3 py-2.5 text-xs leading-relaxed',
            semana.decisao.procurarAtendimento ? 'bg-[rgba(225,29,72,0.1)]' : 'bg-[rgba(245,158,11,0.1)]'
          )}
        >
          <p className="font-bold text-foreground">Por que esta semana mudou</p>
          <p className="mt-0.5 text-foreground">
            <span className="font-semibold">{semana.decisao.situacao}</span>
            {semana.decisao.texto ? ` · ${semana.decisao.texto}` : ''}
          </p>
          {semana.decisao.procurarAtendimento && (
            <p className="mt-1 flex items-start gap-1.5 font-bold text-[#E11D48]">
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Procure atendimento médico antes de voltar a correr.
            </p>
          )}
        </div>
      )}

      {treinos.length === 0 ? (
        <p className="mt-4 text-center text-sm text-foreground-muted">Sem treinos nesta semana.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {treinos.map((t) => (
            <TreinoItem key={`${t.ordem}-${t.tipo}`} treino={t} />
          ))}
        </ul>
      )}
    </div>
  )
}

function TreinoItem({ treino }: { treino: Treino }) {
  return (
    <li
      className={cn(
        'rounded-xl p-3.5',
        treino.forte ? 'bg-[rgba(245,158,11,0.1)] ring-1 ring-[rgba(245,158,11,0.35)]' : 'bg-background-tertiary/60'
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="flex items-center gap-1.5 font-display text-sm font-bold text-foreground">
          <span className="text-[11px] font-bold text-foreground-muted">{treino.ordem}.</span>
          {treino.titulo}
          {treino.forte && (
            <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-500">
              <Zap className="h-3 w-3" />
              forte
            </span>
          )}
        </p>
        <span className="shrink-0 text-xs font-bold tabular-nums text-foreground-muted">
          {treino.minutos} min · {formatKm(treino.km)} km
        </span>
      </div>
      {treino.comoFazer && (
        <p className="mt-1.5 whitespace-pre-line text-[13px] leading-relaxed text-foreground-muted">{treino.comoFazer}</p>
      )}
    </li>
  )
}
