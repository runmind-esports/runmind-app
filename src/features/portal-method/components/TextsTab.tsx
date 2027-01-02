'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Loader2, Undo2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useSimulate } from '../hooks/useMethod'
import { GROUP_LABELS, formatKm } from '../utils/format'
import { findFieldError, textCandidates } from '../utils/params'
import type { CalculatorInput, MethodResponse, Params, TextSpec, Workout } from '../types/method.types'

interface TextsTabProps {
  method: MethodResponse
  draft: Params
  input: CalculatorInput
  fieldErrors: Record<string, string> | null
  onChangeText: (key: string, value: string) => void
}

const PLACEHOLDER = /\{([a-zA-Z0-9_]+)\}/g

function unknownPlaceholders(text: string, placeholders: string[]): string[] {
  const allowed = new Set(placeholders)
  const found = new Set<string>()
  for (const m of text.matchAll(PLACEHOLDER)) {
    if (!allowed.has(m[1])) found.add(m[1])
  }
  return Array.from(found)
}

// Workout texts — one template per workout text, with its allowed
// {placeholders}. The live preview runs the simulator (Simulator tab's
// input) with the current draft, so the trainer sees the rendered how-to.
export function TextsTab({ method, draft, input, fieldErrors, onChangeText }: TextsTabProps) {
  const { simulate, result, isSimulating, errorMessage } = useSimulate()
  const textsKey = JSON.stringify(draft.texts)

  useEffect(() => {
    const timer = setTimeout(() => {
      simulate({ input, params: draft, compare: false })
    }, 700)
    return () => clearTimeout(timer)
    // Re-run only when the templates (or the simulated profile) change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textsKey, input])

  const previewWorkouts = useMemo(() => {
    if (!result) return []
    const seen = new Map<string, { workout: Workout; week: number }>()
    for (const week of result.weeks) {
      for (const w of week.workouts) {
        const key = `${w.type}|${w.title}`
        if (!seen.has(key)) seen.set(key, { workout: w, week: week.number })
      }
    }
    return Array.from(seen.values())
  }, [result])

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        {method.texts.length === 0 && (
          <p className="py-8 text-center text-sm text-foreground-muted">Nenhum modelo de texto no catálogo.</p>
        )}
        {method.texts.map((spec) => (
          <TemplateEditor
            key={spec.key}
            spec={spec}
            value={draft.texts?.[spec.key] ?? ''}
            published={method.published.params.texts?.[spec.key] ?? ''}
            serverError={findFieldError(fieldErrors, textCandidates(spec.key))}
            onChange={(v) => onChangeText(spec.key, v)}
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
            {result ? ` (${GROUP_LABELS[result.profile.group]})` : ''}. Um exemplo de cada treino do plano.
          </p>
          {errorMessage ? (
            <p className="text-xs text-red-400">{errorMessage}</p>
          ) : !result ? (
            <p className="text-xs text-foreground-muted">{isSimulating ? 'Gerando prévia...' : 'Sem prévia ainda.'}</p>
          ) : previewWorkouts.length === 0 ? (
            <p className="text-xs text-foreground-muted">A simulação não gerou treinos.</p>
          ) : (
            <ul className="space-y-3">
              {previewWorkouts.map(({ workout, week }) => (
                <li key={`${workout.type}-${workout.title}`} className="rounded-xl bg-background-tertiary/60 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className={cn('text-sm font-bold', workout.hard ? 'text-amber-400' : 'text-foreground')}>
                      {workout.title}
                    </p>
                    <span className="text-[11px] text-foreground-muted">
                      sem. {week} · {workout.minutes} min · {formatKm(workout.km)} km
                    </span>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-foreground-muted">{workout.howTo}</p>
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
  spec: TextSpec
  value: string
  published: string
  serverError: string | null
  onChange: (value: string) => void
}) {
  const ref = useRef<HTMLTextAreaElement>(null)
  const unknown = unknownPlaceholders(value, spec.placeholders)
  const differs = value !== published

  const insertPlaceholder = (placeholder: string) => {
    const token = `{${placeholder}}`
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
        <label htmlFor={`text-${spec.key}`} className="text-sm font-bold text-foreground">
          {spec.label}
        </label>
        <span className="font-mono text-[11px] text-foreground-muted">{spec.key}</span>
      </div>
      <textarea
        id={`text-${spec.key}`}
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
        {spec.placeholders.map((placeholder) => (
          <button
            key={placeholder}
            type="button"
            onClick={() => insertPlaceholder(placeholder)}
            title="Inserir no texto"
            className="rounded-full bg-accent/10 px-2 py-0.5 font-mono text-[11px] font-bold text-accent hover:bg-accent/20"
          >
            {`{${placeholder}}`}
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
