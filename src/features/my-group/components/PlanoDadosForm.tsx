'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useUpdatePlanoDados } from '../hooks/usePlano'
import { isFaltando } from '../utils/plano'
import type { PlanoDadosRequest } from '../types/plano.types'

interface PlanoDadosFormProps {
  faltando: string[]
  onSaved?: () => void
}

const OBJETIVOS = [5, 10, 21, 42] as const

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

// "Dados que faltam" — the calculator inputs onboarding didn't collect.
// Always asks the two new questions (walked in the test, longest run in
// the last 30 days); asks the rest only when the API lists them in
// `faltando`. Sends only what was answered (PUT /corredor/plano/dados).
export function PlanoDadosForm({ faltando, onSaved }: PlanoDadosFormProps) {
  const { updateDados, isSaving, error, fieldErrors } = useUpdatePlanoDados()

  const precisaTeste = isFaltando(faltando, 'teste3km')
  const precisaObjetivo = isFaltando(faltando, 'objetivo')
  const precisaVolume = isFaltando(faltando, 'volume')
  const precisaMeses = isFaltando(faltando, 'meses')
  const precisaDias = isFaltando(faltando, 'dias')

  const [caminhou, setCaminhou] = useState<boolean | null>(null)
  const [maiorCorrida, setMaiorCorrida] = useState('')
  const [naoSei, setNaoSei] = useState(false)
  const [testeMin, setTesteMin] = useState('')
  const [testeSeg, setTesteSeg] = useState('')
  const [objetivo, setObjetivo] = useState<(typeof OBJETIVOS)[number] | null>(null)
  const [volume, setVolume] = useState('')
  const [meses, setMeses] = useState('')

  const testeSegundos = (toNumber(testeMin) ?? 0) * 60 + (toNumber(testeSeg) ?? 0)
  const testeValido = testeSegundos >= 7 * 60 && testeSegundos <= 60 * 60
  const testeTocado = testeMin !== '' || testeSeg !== ''

  const missingRequired =
    (precisaTeste && !testeValido) ||
    (precisaObjetivo && objetivo === null) ||
    (precisaVolume && toNumber(volume) === undefined) ||
    (precisaMeses && toNumber(meses) === undefined)

  const buildRequest = (): PlanoDadosRequest => {
    const req: PlanoDadosRequest = {}
    if (caminhou !== null) req.caminhouNoTeste = caminhou
    if (naoSei) req.maiorCorrida30dMin = null
    else if (toNumber(maiorCorrida) !== undefined) req.maiorCorrida30dMin = toNumber(maiorCorrida)
    if (precisaTeste && testeValido) req.teste3kmSegundos = testeSegundos
    if (precisaObjetivo && objetivo !== null) req.objetivoKm = objetivo
    if (precisaVolume && toNumber(volume) !== undefined) req.volumeKmSemana = toNumber(volume)
    if (precisaMeses && toNumber(meses) !== undefined) req.mesesCorrendo = toNumber(meses)
    return req
  }

  const request = buildRequest()
  const hasAnything = Object.keys(request).length > 0
  const fieldError = (campo: string) => fieldErrors?.[campo] ?? null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (missingRequired || !hasAnything) return
    try {
      await updateDados(request)
      onSaved?.()
    } catch (err) {
      console.error('Error saving plano dados:', err)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl bg-background-secondary p-5">
      <div>
        <p className="font-display text-base font-bold text-foreground">Faltam alguns dados para montar seu plano</p>
        <p className="mt-1 text-sm text-foreground-muted">Leva menos de um minuto.</p>
      </div>

      {precisaTeste && (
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
              value={testeMin}
              onChange={(e) => setTesteMin(e.target.value)}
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
              value={testeSeg}
              onChange={(e) => setTesteSeg(e.target.value)}
              className={cn(inputCls, 'w-20 text-center')}
            />
          </div>
          {testeTocado && !testeValido && <p className="text-xs text-red-400">O tempo precisa ficar entre 7 e 60 minutos.</p>}
          {fieldError('teste3kmSegundos') && <p className="text-xs text-red-400">{fieldError('teste3kmSegundos')}</p>}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-sm font-bold text-foreground">Você caminhou durante o teste de 3 km?</p>
        <div className="flex gap-2">
          <Choice selected={caminhou === true} onClick={() => setCaminhou(true)}>
            Sim
          </Choice>
          <Choice selected={caminhou === false} onClick={() => setCaminhou(false)}>
            Não
          </Choice>
        </div>
        {fieldError('caminhouNoTeste') && <p className="text-xs text-red-400">{fieldError('caminhouNoTeste')}</p>}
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
            value={naoSei ? '' : maiorCorrida}
            disabled={naoSei}
            onChange={(e) => setMaiorCorrida(e.target.value)}
            className={cn(inputCls, 'flex-1 disabled:opacity-40')}
          />
          <button
            type="button"
            onClick={() => setNaoSei((v) => !v)}
            aria-pressed={naoSei}
            className={cn(
              'min-h-[44px] shrink-0 rounded-xl px-4 text-sm font-bold transition-colors',
              naoSei ? 'bg-accent text-background' : 'bg-background-tertiary text-foreground-muted hover:text-foreground'
            )}
          >
            Não sei
          </button>
        </div>
        <p className="text-xs text-foreground-muted">Opcional.</p>
        {fieldError('maiorCorrida30dMin') && <p className="text-xs text-red-400">{fieldError('maiorCorrida30dMin')}</p>}
      </div>

      {precisaObjetivo && (
        <div className="space-y-2">
          <p className="text-sm font-bold text-foreground">Qual distância você quer correr?</p>
          <div className="flex gap-2">
            {OBJETIVOS.map((o) => (
              <Choice key={o} selected={objetivo === o} onClick={() => setObjetivo(o)}>
                {o} km
              </Choice>
            ))}
          </div>
          {fieldError('objetivoKm') && <p className="text-xs text-red-400">{fieldError('objetivoKm')}</p>}
        </div>
      )}

      {precisaVolume && (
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
          {fieldError('volumeKmSemana') && <p className="text-xs text-red-400">{fieldError('volumeKmSemana')}</p>}
        </label>
      )}

      {precisaMeses && (
        <label className="block space-y-2">
          <span className="text-sm font-bold text-foreground">Há quantos meses você corre?</span>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            placeholder="Ex.: 6 (0 se está começando)"
            value={meses}
            onChange={(e) => setMeses(e.target.value)}
            className={inputCls}
          />
          {fieldError('mesesCorrendo') && <p className="text-xs text-red-400">{fieldError('mesesCorrendo')}</p>}
        </label>
      )}

      {precisaDias && (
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
