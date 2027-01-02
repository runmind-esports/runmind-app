'use client'

import { useEffect, useState } from 'react'
import { Plus, Undo2, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { PendingQuestionBadge } from './StatusBadge'
import { WORKOUT_TYPE_LABELS } from '../utils/format'
import { RUN_WALK_PATTERN, choiceCandidates, findFieldError, getChoice, sameValue } from '../utils/params'
import type { ChoiceOption, ChoiceSpec, MethodResponse, Params } from '../types/method.types'

type ChoiceValue = string | boolean | string[] | undefined

const HARD_FALLBACK: ChoiceOption[] = [
  { value: 'threshold', label: WORKOUT_TYPE_LABELS.threshold },
  { value: 'short_intervals', label: WORKOUT_TYPE_LABELS.short_intervals },
  { value: 'long_intervals', label: WORKOUT_TYPE_LABELS.long_intervals },
]

interface ChoicesTabProps {
  method: MethodResponse
  draft: Params
  fieldErrors: Record<string, string> | null
  onChangeChoice: (path: string, value: ChoiceValue) => void
}

// Structural choices — rendered from the `choices` spec list.
export function ChoicesTab({ method, draft, fieldErrors, onChangeChoice }: ChoicesTabProps) {
  if (method.choices.length === 0) {
    return <p className="py-8 text-center text-sm text-foreground-muted">Nenhuma escolha de estrutura no catálogo.</p>
  }

  return (
    <div className="space-y-3">
      {method.choices.map((spec) => {
        const value = getChoice(draft.choices, spec.key)
        const published = getChoice(method.published.params.choices, spec.key)
        const differs = !sameValue(value, published)
        const error = findFieldError(fieldErrors, choiceCandidates(spec.key))
        return (
          <div
            key={spec.key}
            className={cn('rounded-2xl bg-background-secondary p-5', differs && 'ring-1 ring-accent/30', error && 'ring-1 ring-red-500/50')}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-foreground">{spec.label}</p>
                  {spec.pendingQuestion && <PendingQuestionBadge code={spec.pendingQuestion} />}
                </div>
                {spec.description && <p className="mt-1 text-xs leading-relaxed text-foreground-muted">{spec.description}</p>}
              </div>
              <div className="shrink-0">
                <ChoiceInput spec={spec} value={value} onChange={(v) => onChangeChoice(spec.key, v)} />
              </div>
            </div>
            {differs && (
              <button
                type="button"
                onClick={() => onChangeChoice(spec.key, published)}
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold text-foreground-muted hover:text-foreground"
              >
                <Undo2 className="h-3 w-3" />
                Publicada: {describe(spec, published)}
              </button>
            )}
            {error && <p className="mt-2 text-xs text-red-400">{error}</p>}
          </div>
        )
      })}
    </div>
  )
}

function describe(spec: ChoiceSpec, value: ChoiceValue): string {
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não'
  if (Array.isArray(value)) return value.length ? value.join(', ') : '—'
  if (typeof value === 'string') {
    const opt = (spec.options ?? HARD_FALLBACK).find((o) => o.value === value)
    return opt?.label ?? value
  }
  return '—'
}

function ChoiceInput({
  spec,
  value,
  onChange,
}: {
  spec: ChoiceSpec
  value: ChoiceValue
  onChange: (value: ChoiceValue) => void
}) {
  if (spec.type === 'boolean') {
    const on = value === true
    return (
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={spec.label}
        onClick={() => onChange(!on)}
        className={cn('relative h-6 w-11 rounded-full transition-colors', on ? 'bg-accent' : 'bg-background-tertiary')}
      >
        <span
          className={cn(
            'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
            on ? 'translate-x-[22px]' : 'translate-x-0.5'
          )}
        />
      </button>
    )
  }

  if (spec.type === 'hard') {
    const options = spec.options && spec.options.length > 0 ? spec.options : HARD_FALLBACK
    return (
      <select
        value={typeof value === 'string' ? value : ''}
        aria-label={spec.label}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-lg bg-background-tertiary px-3 py-2 text-sm text-foreground outline-none focus:ring-1 focus:ring-accent"
      >
        {typeof value !== 'string' && <option value="">Selecione</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    )
  }

  if (spec.type === 'run_walk_default') {
    return (
      <RunWalkInput
        value={typeof value === 'string' ? value : ''}
        ariaLabel={spec.label}
        onCommit={(v) => onChange(v)}
      />
    )
  }

  // run_walk_list: one pattern per workout order in the week
  const list = Array.isArray(value) ? value : []
  return (
    <div className="flex flex-col items-end gap-2">
      {list.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="text-[11px] font-bold text-foreground-muted">Treino {i + 1}</span>
          <RunWalkInput
            value={item}
            ariaLabel={`${spec.label}, treino ${i + 1}`}
            onCommit={(v) => onChange(list.map((x, j) => (j === i ? v : x)))}
          />
          <button
            type="button"
            onClick={() => onChange(list.filter((_, j) => j !== i))}
            aria-label={`Remover treino ${i + 1}`}
            className="text-foreground-muted hover:text-red-400"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...list, list[list.length - 1] ?? '2/2'])}
        className="inline-flex items-center gap-1 rounded-full bg-background-tertiary px-3 py-1.5 text-xs font-bold text-foreground hover:bg-background-tertiary/80"
      >
        <Plus className="h-3.5 w-3.5" />
        Adicionar treino
      </button>
    </div>
  )
}

// "2/1" input: 2 min running / 1 min walking. Commits on blur when valid.
function RunWalkInput({
  value,
  ariaLabel,
  onCommit,
}: {
  value: string
  ariaLabel: string
  onCommit: (value: string) => void
}) {
  const [text, setText] = useState(value)
  const [error, setError] = useState(false)

  useEffect(() => {
    setText(value)
    setError(false)
  }, [value])

  const commit = () => {
    const normalized = text.trim().replace(/\s+/g, '')
    if (!RUN_WALK_PATTERN.test(normalized)) {
      setError(true)
      return
    }
    setError(false)
    if (normalized !== value) onCommit(normalized)
  }

  return (
    <div className="flex flex-col items-end">
      <input
        value={text}
        aria-label={ariaLabel}
        aria-invalid={error || undefined}
        placeholder="2/1"
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            commit()
          }
        }}
        className={cn(
          'w-20 rounded-lg bg-background-tertiary px-2.5 py-1.5 text-center text-sm font-semibold tabular-nums text-foreground outline-none ring-1 ring-transparent focus:ring-accent',
          error && 'ring-red-500/70'
        )}
      />
      <span className={cn('mt-0.5 text-[10px]', error ? 'text-red-400' : 'text-foreground-muted')}>
        {error ? 'Use correndo/caminhando, ex.: 2/1' : 'min correndo / caminhando'}
      </span>
    </div>
  )
}
