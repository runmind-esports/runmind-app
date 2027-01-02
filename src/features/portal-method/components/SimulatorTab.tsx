'use client'

import { Fragment, useState } from 'react'
import { ChevronDown, ChevronRight, Loader2, Play } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSimular } from '../hooks/useMethod'
import { GRUPO_LABELS, TIPO_SEMANA_LABELS, formatKm, formatNumber } from '../utils/format'
import type { EntradaSimulacao, ObjetivoKm, Params, Perfil, Semana, Treino } from '../types/method.types'

interface SimulatorTabProps {
  draft: Params
  entrada: EntradaSimulacao
  onChangeEntrada: (entrada: EntradaSimulacao) => void
}

export const DEFAULT_ENTRADA: EntradaSimulacao = {
  teste3kmSegundos: 990,
  caminhouNoTeste: false,
  volumeKmSemana: 20,
  mesesCorrendo: 12,
  diasDisponiveis: 4,
  maiorCorrida30dMin: 60,
  objetivoKm: 10,
  sexo: '',
  idade: null,
}

const OBJETIVOS: ObjetivoKm[] = [5, 10, 21, 42]
const DIAS = [2, 3, 4, 5, 6, 7]

const inputCls =
  'w-full rounded-lg bg-background-tertiary px-3 py-2 text-sm text-foreground outline-none ring-1 ring-transparent focus:ring-accent'
const labelCls = 'text-[11px] font-bold uppercase tracking-wide text-foreground-muted'

function numOrNull(text: string): number | null {
  if (text.trim() === '') return null
  const n = Number(text.replace(',', '.'))
  return Number.isFinite(n) ? n : null
}

// Simulador — the spreadsheet's "Calculadora" tab: same inputs, runs the
// current (unsaved) draft and the published version side by side.
export function SimulatorTab({ draft, entrada, onChangeEntrada }: SimulatorTabProps) {
  const { simular, resultado, isSimulating, errorMessage, fieldErrors } = useSimular()
  const set = <K extends keyof EntradaSimulacao>(key: K, value: EntradaSimulacao[K]) =>
    onChangeEntrada({ ...entrada, [key]: value })

  const testMin = Math.floor(entrada.teste3kmSegundos / 60)
  const testSec = entrada.teste3kmSegundos % 60
  const entradaError = (campo: string) => fieldErrors?.[`entrada.${campo}`] ?? null
  const paramsErrors = fieldErrors
    ? Object.entries(fieldErrors).filter(([k]) => k.startsWith('params.'))
    : []

  const run = () => simular({ entrada, params: draft, comparar: true })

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
                onChange={(e) => set('teste3kmSegundos', Math.max(0, Number(e.target.value) || 0) * 60 + testSec)}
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
                  set('teste3kmSegundos', testMin * 60 + Math.min(59, Math.max(0, Number(e.target.value) || 0)))
                }
                className={cn(inputCls, 'w-16 text-center')}
              />
              <span className="text-xs text-foreground-muted">s</span>
            </div>
            <FieldError message={entradaError('teste3kmSegundos')} />
          </div>

          <div className="space-y-1.5">
            <span className={labelCls}>Caminhou no teste</span>
            <div className="flex gap-2">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  onClick={() => set('caminhouNoTeste', v)}
                  className={cn(
                    'flex-1 rounded-lg px-3 py-2 text-sm font-bold transition-colors',
                    entrada.caminhouNoTeste === v ? 'bg-accent text-background' : 'bg-background-tertiary text-foreground-muted'
                  )}
                >
                  {v ? 'Sim' : 'Não'}
                </button>
              ))}
            </div>
            <FieldError message={entradaError('caminhouNoTeste')} />
          </div>

          <label className="space-y-1.5">
            <span className={labelCls}>Volume (km/semana)</span>
            <input
              type="number"
              min={0}
              step="0.5"
              value={entrada.volumeKmSemana}
              onChange={(e) => set('volumeKmSemana', numOrNull(e.target.value) ?? 0)}
              className={inputCls}
            />
            <FieldError message={entradaError('volumeKmSemana')} />
          </label>

          <label className="space-y-1.5">
            <span className={labelCls}>Meses correndo</span>
            <input
              type="number"
              min={0}
              value={entrada.mesesCorrendo}
              onChange={(e) => set('mesesCorrendo', numOrNull(e.target.value) ?? 0)}
              className={inputCls}
            />
            <FieldError message={entradaError('mesesCorrendo')} />
          </label>

          <div className="space-y-1.5">
            <span className={labelCls}>Dias disponíveis</span>
            <div className="flex gap-1">
              {DIAS.map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => set('diasDisponiveis', d)}
                  className={cn(
                    'flex-1 rounded-lg py-2 text-sm font-bold transition-colors',
                    entrada.diasDisponiveis === d ? 'bg-accent text-background' : 'bg-background-tertiary text-foreground-muted'
                  )}
                >
                  {d}
                </button>
              ))}
            </div>
            <FieldError message={entradaError('diasDisponiveis')} />
          </div>

          <label className="space-y-1.5">
            <span className={labelCls}>Maior corrida 30 dias (min)</span>
            <input
              type="number"
              min={0}
              placeholder="Opcional"
              value={entrada.maiorCorrida30dMin ?? ''}
              onChange={(e) => set('maiorCorrida30dMin', numOrNull(e.target.value))}
              className={inputCls}
            />
            <FieldError message={entradaError('maiorCorrida30dMin')} />
          </label>

          <div className="space-y-1.5">
            <span className={labelCls}>Objetivo</span>
            <div className="flex gap-1">
              {OBJETIVOS.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => set('objetivoKm', o)}
                  className={cn(
                    'flex-1 rounded-lg py-2 text-sm font-bold transition-colors',
                    entrada.objetivoKm === o ? 'bg-accent text-background' : 'bg-background-tertiary text-foreground-muted'
                  )}
                >
                  {o}
                </button>
              ))}
            </div>
            <FieldError message={entradaError('objetivoKm')} />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="space-y-1.5">
              <span className={labelCls}>Sexo</span>
              <select value={entrada.sexo} onChange={(e) => set('sexo', e.target.value)} className={inputCls}>
                <option value="">—</option>
                <option value="F">Feminino</option>
                <option value="M">Masculino</option>
              </select>
              <FieldError message={entradaError('sexo')} />
            </label>
            <label className="space-y-1.5">
              <span className={labelCls}>Idade</span>
              <input
                type="number"
                min={0}
                placeholder="Opcional"
                value={entrada.idade ?? ''}
                onChange={(e) => set('idade', numOrNull(e.target.value))}
                className={inputCls}
              />
              <FieldError message={entradaError('idade')} />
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

      {isSimulating && !resultado && (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-foreground-muted" />
        </div>
      )}

      {!resultado && !isSimulating && !errorMessage && (
        <p className="py-6 text-center text-sm text-foreground-muted">Preencha os dados e clique em Simular.</p>
      )}

      {resultado && (
        <div className={cn('space-y-6 transition-opacity', isSimulating && 'opacity-60')}>
          <PerfilCard perfil={resultado.perfil} comparado={resultado.comparacao?.perfil} versao={resultado.comparacao?.versao} />
          <WeeksComparison
            semanas={resultado.semanas}
            publicadas={resultado.comparacao?.semanas ?? null}
            versao={resultado.comparacao?.versao}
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

function PerfilCard({ perfil, comparado, versao }: { perfil: Perfil; comparado?: Perfil; versao?: number }) {
  const r = perfil.ritmos
  const c = comparado?.ritmos
  const rows: { label: string; value: string; other?: string }[] = [
    { label: 'Grupo pelo teste', value: GRUPO_LABELS[perfil.grupoTeste], other: comparado && GRUPO_LABELS[comparado.grupoTeste] },
    { label: 'Grupo pelo histórico', value: GRUPO_LABELS[perfil.grupoHistorico], other: comparado && GRUPO_LABELS[comparado.grupoHistorico] },
    { label: 'Índice de condicionamento', value: formatNumber(perfil.indice), other: comparado && formatNumber(comparado.indice) },
    { label: 'Máximo de sessões', value: String(perfil.maxSessoes), other: comparado && String(comparado.maxSessoes) },
    { label: 'Teto de volume', value: `${formatNumber(perfil.tetoVolumeMin, 0)} min`, other: comparado && `${formatNumber(comparado.tetoVolumeMin, 0)} min` },
  ]
  const ritmos: { label: string; value: string; other?: string }[] = [
    { label: 'Teste', value: r.teste.texto, other: c?.teste.texto },
    { label: 'Leve', value: r.leve.texto, other: c?.leve.texto },
    { label: 'Limiar', value: r.limiar.texto, other: c?.limiar.texto },
    { label: 'Tiros longos', value: r.tirosLongos.texto, other: c?.tirosLongos.texto },
    { label: 'Supramáxima', value: r.supramaxima.texto, other: c?.supramaxima.texto },
  ]

  return (
    <section className="rounded-2xl bg-background-secondary p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className={labelCls}>Perfil</p>
          <p className="font-display text-xl font-bold text-foreground">
            <CompareValue value={perfil.grupoRotulo} other={comparado?.grupoRotulo} />
          </p>
        </div>
        {versao !== undefined && (
          <p className="text-[11px] text-foreground-muted">
            <span className="text-accent">Rascunho</span> · <span className="line-through">publicada v{versao}</span>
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
          {ritmos.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <dt className="text-foreground-muted">Ritmo {row.label.toLowerCase()}</dt>
              <dd className="text-right tabular-nums">
                <CompareValue value={row.value} other={row.other} />
              </dd>
            </div>
          ))}
          {r.porEsforco && <p className="text-xs text-amber-400">Caminhou no teste: treina por esforço.</p>}
        </dl>
      </div>

      <div className="mt-5 rounded-xl bg-background-tertiary/60 p-4">
        <p className={labelCls}>Plano indicado</p>
        <p className="mt-1 text-sm leading-relaxed text-foreground">{perfil.plano.texto}</p>
        {comparado && comparado.plano.texto !== perfil.plano.texto && (
          <p className="mt-2 text-xs leading-relaxed text-foreground-muted">
            <span className="font-bold">Publicada:</span> {comparado.plano.texto}
          </p>
        )}
        <div className="mt-2 flex flex-wrap gap-2 text-[11px] text-foreground-muted">
          {perfil.comecandoDoZero && <span className="rounded-full bg-background-tertiary px-2 py-0.5">Começando do zero</span>}
          {perfil.corridaCaminhada && <span className="rounded-full bg-background-tertiary px-2 py-0.5">Corrida e caminhada</span>}
        </div>
      </div>
    </section>
  )
}

type Metric = 'volumeMin' | 'km' | 'sessoes' | 'longaoMin' | 'treinosFortes'
const METRICS: { key: Metric; label: string; fmt: (n: number) => string }[] = [
  { key: 'volumeMin', label: 'Volume (min)', fmt: (n) => formatNumber(n, 0) },
  { key: 'km', label: 'km', fmt: formatKm },
  { key: 'sessoes', label: 'Sessões', fmt: (n) => String(n) },
  { key: 'longaoMin', label: 'Longão (min)', fmt: (n) => formatNumber(n, 0) },
  { key: 'treinosFortes', label: 'Fortes', fmt: (n) => String(n) },
]

function WeeksComparison({
  semanas,
  publicadas,
  versao,
}: {
  semanas: Semana[]
  publicadas: Semana[] | null
  versao?: number
}) {
  const [open, setOpen] = useState<Set<number>>(new Set())
  const toggle = (n: number) =>
    setOpen((prev) => {
      const next = new Set(prev)
      if (next.has(n)) next.delete(n)
      else next.add(n)
      return next
    })

  const byNumero = new Map((publicadas ?? []).map((s) => [s.numero, s]))
  const numeros = Array.from(new Set([...semanas.map((s) => s.numero), ...(publicadas ?? []).map((s) => s.numero)])).sort(
    (a, b) => a - b
  )
  const draftByNumero = new Map(semanas.map((s) => [s.numero, s]))

  return (
    <section className="rounded-2xl bg-background-secondary p-5">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-sm font-bold text-foreground">Semanas</h3>
        {publicadas && (
          <p className="text-[11px] text-foreground-muted">
            Cada célula: <span className="text-foreground">rascunho</span> · publicada v{versao}. Diferenças em destaque.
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
            {numeros.map((n) => {
              const d = draftByNumero.get(n)
              const p = byNumero.get(n)
              const isOpen = open.has(n)
              const tipoDiffers = publicadas && d?.tipo !== p?.tipo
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
                    <td className={cn('py-2.5 pr-3', tipoDiffers ? 'text-accent' : 'text-foreground-muted')}>
                      {d ? d.rotulo || TIPO_SEMANA_LABELS[d.tipo] : '—'}
                      {tipoDiffers && p && (
                        <span className="ml-1.5 text-[11px] text-foreground-muted line-through">
                          {p.rotulo || TIPO_SEMANA_LABELS[p.tipo]}
                        </span>
                      )}
                    </td>
                    {METRICS.map((m) => {
                      const dv = d?.[m.key]
                      const pv = p?.[m.key]
                      const differs = publicadas !== null && dv !== pv
                      return (
                        <td
                          key={m.key}
                          className={cn('py-2.5 pr-3 text-right tabular-nums', differs && 'bg-accent/[0.07]')}
                        >
                          <span className={cn('font-semibold', differs ? 'text-accent' : 'text-foreground')}>
                            {dv === undefined ? '—' : m.fmt(dv)}
                          </span>
                          {publicadas && (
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
                        <div className={cn('grid gap-3 pt-1', publicadas && 'md:grid-cols-2')}>
                          <TreinosList titulo="Rascunho" treinos={d?.treinos ?? []} />
                          {publicadas && <TreinosList titulo={`Publicada v${versao ?? ''}`} treinos={p?.treinos ?? []} muted />}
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

function TreinosList({ titulo, treinos, muted }: { titulo: string; treinos: Treino[]; muted?: boolean }) {
  return (
    <div className={cn('rounded-xl bg-background-tertiary/50 p-3', muted && 'opacity-80')}>
      <p className={cn(labelCls, 'mb-2')}>{titulo}</p>
      {treinos.length === 0 ? (
        <p className="text-xs text-foreground-muted">Sem treinos nesta semana.</p>
      ) : (
        <ul className="space-y-2.5">
          {[...treinos]
            .sort((a, b) => a.ordem - b.ordem)
            .map((t) => (
              <li key={`${t.ordem}-${t.tipo}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className={cn('text-sm font-bold', t.forte ? 'text-amber-400' : 'text-foreground')}>
                    {t.ordem}. {t.titulo}
                  </p>
                  <span className="shrink-0 text-[11px] tabular-nums text-foreground-muted">
                    {t.minutos} min · {formatKm(t.km)} km
                  </span>
                </div>
                <p className="mt-0.5 whitespace-pre-line text-xs leading-relaxed text-foreground-muted">{t.comoFazer}</p>
              </li>
            ))}
        </ul>
      )}
    </div>
  )
}
