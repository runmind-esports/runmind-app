'use client'

import { useEffect, useMemo, useState } from 'react'
import { RotateCcw, Undo2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ParamValueInput } from './ParamValueInput'
import { StatusBadge } from './StatusBadge'
import { formatRange, toDisplay, unitLabel } from '../utils/format'
import { findFieldError, valueCandidates } from '../utils/params'
import type { MethodResponse, Params, ParamSpec } from '../types/method.types'

interface ParamsTabProps {
  method: MethodResponse
  draft: Params
  fieldErrors: Record<string, string> | null
  focusKey: string | null
  onFocusHandled: () => void
  onChangeValue: (key: string, value: number) => void
}

export function paramValue(params: Params | undefined, spec: ParamSpec): number {
  const v = params?.values?.[spec.key]
  return typeof v === 'number' ? v : spec.default
}

// Parâmetros tab — every ParamSpec grouped by `sections`, in catalog order.
export function ParamsTab({ method, draft, fieldErrors, focusKey, onFocusHandled, onChangeValue }: ParamsTabProps) {
  const [highlightKey, setHighlightKey] = useState<string | null>(null)

  const grouped = useMemo(() => {
    const bySection = new Map<string, ParamSpec[]>()
    for (const spec of method.specs) {
      const list = bySection.get(spec.section) ?? []
      list.push(spec)
      bySection.set(spec.section, list)
    }
    const known: { id: string; label: string; specs: ParamSpec[] }[] = method.sections.map((s) => ({
      id: s.id,
      label: s.label,
      specs: bySection.get(s.id) ?? [],
    }))
    // Specs pointing at a section missing from `sections` still show up.
    const knownIds = new Set<string>(method.sections.map((s) => s.id))
    const orphans = method.specs.filter((s) => !knownIds.has(s.section))
    if (orphans.length > 0) known.push({ id: '__other', label: 'Outros', specs: orphans })
    return known.filter((g) => g.specs.length > 0)
  }, [method.specs, method.sections])

  // Scroll to a param linked from a pending question card.
  useEffect(() => {
    if (!focusKey) return
    const el = document.getElementById(`param-${focusKey}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      setHighlightKey(focusKey)
    }
    onFocusHandled()
  }, [focusKey, onFocusHandled])

  useEffect(() => {
    if (!highlightKey) return
    const timer = setTimeout(() => setHighlightKey(null), 2400)
    return () => clearTimeout(timer)
  }, [highlightKey])

  if (grouped.length === 0) {
    return <p className="py-8 text-center text-sm text-foreground-muted">Nenhum parâmetro no catálogo.</p>
  }

  return (
    <div className="space-y-6">
      {grouped.map((g) => (
        <section key={g.id} className="rounded-2xl bg-background-secondary p-5">
          <h3 className="mb-3 font-display text-sm font-bold text-foreground">{g.label}</h3>
          <div className="hidden md:grid grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_auto_minmax(0,1fr)] gap-4 px-2 pb-2 text-[11px] font-bold uppercase tracking-wide text-foreground-muted">
            <span>Parâmetro</span>
            <span>Valor</span>
            <span>Situação</span>
            <span>Fonte</span>
          </div>
          <div className="space-y-1">
            {g.specs.map((spec) => (
              <ParamRow
                key={spec.key}
                spec={spec}
                draftValue={paramValue(draft, spec)}
                publishedValue={paramValue(method.published.params, spec)}
                defaultValue={paramValue(method.default, spec)}
                serverError={findFieldError(fieldErrors, valueCandidates(spec.key))}
                highlighted={highlightKey === spec.key}
                onChange={(v) => onChangeValue(spec.key, v)}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

interface ParamRowProps {
  spec: ParamSpec
  draftValue: number
  publishedValue: number
  defaultValue: number
  serverError: string | null
  highlighted: boolean
  onChange: (value: number) => void
}

function ParamRow({ spec, draftValue, publishedValue, defaultValue, serverError, highlighted, onChange }: ParamRowProps) {
  const [parseError, setParseError] = useState<string | null>(null)
  const differsFromPublished = draftValue !== publishedValue
  const differsFromDefault = draftValue !== defaultValue
  const error = parseError ?? serverError

  return (
    <div
      id={`param-${spec.key}`}
      className={cn(
        'grid grid-cols-1 gap-2 rounded-xl px-2 py-2.5 transition-colors md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.3fr)_auto_minmax(0,1fr)] md:items-start md:gap-4',
        differsFromPublished && 'bg-accent/[0.04]',
        highlighted && 'bg-accent/15',
        error && 'bg-red-500/[0.06]'
      )}
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-foreground">{spec.label}</p>
        <p className="truncate font-mono text-[11px] text-foreground-muted" title={spec.key}>
          {spec.key}
        </p>
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <ParamValueInput
            value={draftValue}
            spec={spec}
            hasError={Boolean(error)}
            ariaLabel={spec.label}
            onCommit={onChange}
            onParseError={setParseError}
          />
          {differsFromPublished && (
            <button
              type="button"
              onClick={() => {
                setParseError(null)
                onChange(publishedValue)
              }}
              title="Voltar ao valor publicado"
              className="inline-flex items-center gap-1 rounded-full bg-background-tertiary px-2 py-1 text-[11px] font-bold text-foreground-muted hover:text-foreground"
            >
              <Undo2 className="h-3 w-3" />
              Publicada: {toDisplay(publishedValue, spec.unit)}
            </button>
          )}
          {differsFromDefault && (
            <button
              type="button"
              onClick={() => {
                setParseError(null)
                onChange(defaultValue)
              }}
              title="Voltar ao padrão da planilha"
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold text-foreground-muted hover:text-foreground"
            >
              <RotateCcw className="h-3 w-3" />
              Padrão {toDisplay(defaultValue, spec.unit)}
            </button>
          )}
        </div>
        <p className="mt-1 text-[11px] text-foreground-muted">
          Faixa: {formatRange(spec)} {unitLabel(spec.unit)}
          {spec.integer ? ' · inteiro' : ''}
        </p>
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      </div>

      <div>
        <StatusBadge status={spec.situation} pendingQuestion={spec.pendingQuestion} />
      </div>

      <p className="text-xs leading-relaxed text-foreground-muted">{spec.source || '—'}</p>
    </div>
  )
}
