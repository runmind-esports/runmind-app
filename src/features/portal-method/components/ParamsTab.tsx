'use client'

import { useEffect, useMemo, useState } from 'react'
import { RotateCcw, Undo2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ParamValueInput } from './ParamValueInput'
import { SituacaoBadge } from './SituacaoBadge'
import { formatRange, toDisplay, unitLabel } from '../utils/format'
import { findFieldError, valorCandidates } from '../utils/params'
import type { MetodoResponse, Params, ParamSpec } from '../types/method.types'

interface ParamsTabProps {
  metodo: MetodoResponse
  draft: Params
  fieldErrors: Record<string, string> | null
  focusKey: string | null
  onFocusHandled: () => void
  onChangeValor: (key: string, value: number) => void
}

export function paramValue(params: Params | undefined, spec: ParamSpec): number {
  const v = params?.valores?.[spec.key]
  return typeof v === 'number' ? v : spec.padrao
}

// Parâmetros tab — every ParamSpec grouped by `secoes`, in catalog order.
export function ParamsTab({ metodo, draft, fieldErrors, focusKey, onFocusHandled, onChangeValor }: ParamsTabProps) {
  const [highlightKey, setHighlightKey] = useState<string | null>(null)

  const grouped = useMemo(() => {
    const bySecao = new Map<string, ParamSpec[]>()
    for (const spec of metodo.specs) {
      const list = bySecao.get(spec.secao) ?? []
      list.push(spec)
      bySecao.set(spec.secao, list)
    }
    const known = metodo.secoes.map((s) => ({ id: s.id, rotulo: s.rotulo, specs: bySecao.get(s.id) ?? [] }))
    // Specs pointing at a section missing from `secoes` still show up.
    const knownIds = new Set(metodo.secoes.map((s) => s.id))
    const orphans = metodo.specs.filter((s) => !knownIds.has(s.secao))
    if (orphans.length > 0) known.push({ id: '__outros', rotulo: 'Outros', specs: orphans })
    return known.filter((g) => g.specs.length > 0)
  }, [metodo.specs, metodo.secoes])

  // Scroll to a param linked from a pendência card.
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
          <h3 className="mb-3 font-display text-sm font-bold text-foreground">{g.rotulo}</h3>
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
                publishedValue={paramValue(metodo.publicada.params, spec)}
                defaultValue={paramValue(metodo.padrao, spec)}
                serverError={findFieldError(fieldErrors, valorCandidates(spec.key))}
                highlighted={highlightKey === spec.key}
                onChange={(v) => onChangeValor(spec.key, v)}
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
        <p className="text-sm font-semibold text-foreground">{spec.rotulo}</p>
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
            ariaLabel={spec.rotulo}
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
              Publicada: {toDisplay(publishedValue, spec.unidade)}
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
              Padrão {toDisplay(defaultValue, spec.unidade)}
            </button>
          )}
        </div>
        <p className="mt-1 text-[11px] text-foreground-muted">
          Faixa: {formatRange(spec)} {unitLabel(spec.unidade)}
          {spec.inteiro ? ' · inteiro' : ''}
        </p>
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      </div>

      <div>
        <SituacaoBadge situacao={spec.situacao} pendencia={spec.pendencia} />
      </div>

      <p className="text-xs leading-relaxed text-foreground-muted">{spec.fonte || '—'}</p>
    </div>
  )
}
