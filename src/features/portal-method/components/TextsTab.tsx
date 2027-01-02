'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Loader2, Undo2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSimular } from '../hooks/useMethod'
import { GRUPO_LABELS, formatKm } from '../utils/format'
import { findFieldError, textoCandidates } from '../utils/params'
import type { EntradaSimulacao, MetodoResponse, Params, TextoSpec, Treino } from '../types/method.types'

interface TextsTabProps {
  metodo: MetodoResponse
  draft: Params
  entrada: EntradaSimulacao
  fieldErrors: Record<string, string> | null
  onChangeTexto: (chave: string, value: string) => void
}

const PLACEHOLDER = /\{([a-zA-Z0-9_]+)\}/g

function unknownCampos(text: string, campos: string[]): string[] {
  const allowed = new Set(campos)
  const found = new Set<string>()
  for (const m of text.matchAll(PLACEHOLDER)) {
    if (!allowed.has(m[1])) found.add(m[1])
  }
  return Array.from(found)
}

// Textos dos treinos — one template per workout text, with its allowed
// {campos}. The live preview runs the simulator (Simulador tab's entrada)
// with the current draft, so the trainer sees the rendered "como fazer".
export function TextsTab({ metodo, draft, entrada, fieldErrors, onChangeTexto }: TextsTabProps) {
  const { simular, resultado, isSimulating, errorMessage } = useSimular()
  const textosKey = JSON.stringify(draft.textos)

  useEffect(() => {
    const timer = setTimeout(() => {
      simular({ entrada, params: draft, comparar: false })
    }, 700)
    return () => clearTimeout(timer)
    // Re-run only when the templates (or the simulated profile) change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textosKey, entrada])

  const previewTreinos = useMemo(() => {
    if (!resultado) return []
    const seen = new Map<string, { treino: Treino; semana: number }>()
    for (const semana of resultado.semanas) {
      for (const t of semana.treinos) {
        const key = `${t.tipo}|${t.titulo}`
        if (!seen.has(key)) seen.set(key, { treino: t, semana: semana.numero })
      }
    }
    return Array.from(seen.values())
  }, [resultado])

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        {metodo.textos.length === 0 && (
          <p className="py-8 text-center text-sm text-foreground-muted">Nenhum modelo de texto no catálogo.</p>
        )}
        {metodo.textos.map((spec) => (
          <TemplateEditor
            key={spec.chave}
            spec={spec}
            value={draft.textos?.[spec.chave] ?? ''}
            published={metodo.publicada.params.textos?.[spec.chave] ?? ''}
            serverError={findFieldError(fieldErrors, textoCandidates(spec.chave))}
            onChange={(v) => onChangeTexto(spec.chave, v)}
          />
        ))}
      </div>

      <aside className="lg:sticky lg:top-4 lg:self-start">
        <div className="rounded-2xl bg-background-secondary p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-foreground">Prévia</h3>
            {isSimulating && <Loader2 className="h-4 w-4 animate-spin text-foreground-muted" />}
          </div>
          <p className="mb-4 text-xs text-foreground-muted">
            Simulação com o perfil da aba Simulador
            {resultado ? ` (${GRUPO_LABELS[resultado.perfil.grupo]})` : ''}. Um exemplo de cada treino do plano.
          </p>
          {errorMessage ? (
            <p className="text-xs text-red-400">{errorMessage}</p>
          ) : !resultado ? (
            <p className="text-xs text-foreground-muted">{isSimulating ? 'Gerando prévia...' : 'Sem prévia ainda.'}</p>
          ) : previewTreinos.length === 0 ? (
            <p className="text-xs text-foreground-muted">A simulação não gerou treinos.</p>
          ) : (
            <ul className="space-y-3">
              {previewTreinos.map(({ treino, semana }) => (
                <li key={`${treino.tipo}-${treino.titulo}`} className="rounded-xl bg-background-tertiary/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className={cn('text-sm font-bold', treino.forte ? 'text-amber-400' : 'text-foreground')}>
                      {treino.titulo}
                    </p>
                    <span className="text-[11px] text-foreground-muted">
                      sem. {semana} · {treino.minutos} min · {formatKm(treino.km)} km
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-foreground-muted">{treino.comoFazer}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  )
}

function TemplateEditor({
  spec,
  value,
  published,
  serverError,
  onChange,
}: {
  spec: TextoSpec
  value: string
  published: string
  serverError: string | null
  onChange: (value: string) => void
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const unknown = unknownCampos(value, spec.campos)
  const differs = value !== published

  const insertCampo = (campo: string) => {
    const token = `{${campo}}`
    const el = ref.current
    if (!el) {
      onChange(value + token)
      return
    }
    const start = el.selectionStart ?? value.length
    const end = el.selectionEnd ?? value.length
    const next = value.slice(0, start) + token + value.slice(end)
    onChange(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + token.length, start + token.length)
    })
  }

  return (
    <div className={cn('rounded-2xl bg-background-secondary p-5', differs && 'ring-1 ring-accent/30')}>
      <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
        <label htmlFor={`texto-${spec.chave}`} className="text-sm font-bold text-foreground">
          {spec.rotulo}
        </label>
        <span className="font-mono text-[11px] text-foreground-muted">{spec.chave}</span>
      </div>
      <textarea
        id={`texto-${spec.chave}`}
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        className={cn(
          'w-full resize-y rounded-lg bg-background-tertiary p-3 text-sm leading-relaxed text-foreground outline-none ring-1 ring-transparent focus:ring-accent',
          (serverError || unknown.length > 0) && 'ring-red-500/60'
        )}
      />
      <div className="mt-2 flex flex-wrap gap-1.5">
        {spec.campos.map((campo) => (
          <button
            key={campo}
            type="button"
            onClick={() => insertCampo(campo)}
            title="Inserir no texto"
            className="rounded-full bg-accent/10 px-2 py-0.5 font-mono text-[11px] font-bold text-accent hover:bg-accent/20"
          >
            {`{${campo}}`}
          </button>
        ))}
      </div>
      {unknown.length > 0 && (
        <p className="mt-2 text-xs text-red-400">
          Campo{unknown.length > 1 ? 's' : ''} não permitido{unknown.length > 1 ? 's' : ''}:{' '}
          {unknown.map((c) => `{${c}}`).join(', ')}
        </p>
      )}
      {serverError && <p className="mt-2 text-xs text-red-400">{serverError}</p>}
      {differs && (
        <button
          type="button"
          onClick={() => onChange(published)}
          className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-foreground-muted hover:text-foreground"
        >
          <Undo2 className="h-3 w-3" />
          Voltar ao texto publicado
        </button>
      )}
    </div>
  )
}
