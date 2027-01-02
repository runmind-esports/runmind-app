'use client'

import { useState } from 'react'
import { Undo2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ParamValueInput } from './ParamValueInput'
import { GROUP_LABELS, formatNumber } from '../utils/format'
import { capCandidates, findFieldError } from '../utils/params'
import type { CapDistance, Group, MethodResponse, Params } from '../types/method.types'

const GROUPS: Group[] = ['beginner', 'intermediate', 'advanced']
const DISTANCES: CapDistance[] = ['5', '10', '21', '42']

interface VolumeCapTabProps {
  method: MethodResponse
  draft: Params
  fieldErrors: Record<string, string> | null
  onChangeCap: (group: Group, distance: CapDistance, value: number) => void
}

// Volume caps — weekly volume cap (min) per group × goal distance.
// The beginner has no 21/42 km cap: it always uses the 10 km one.
export function VolumeCapTab({ method, draft, fieldErrors, onChangeCap }: VolumeCapTabProps) {
  return (
    <div className="rounded-2xl bg-background-secondary p-5">
      <div className="mb-4">
        <h3 className="font-display text-sm font-bold text-foreground">Teto de volume semanal</h3>
        <p className="text-xs text-foreground-muted">
          Minutos por semana, por grupo e distância objetivo. Sem teto, o plano vai para o treinador.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] font-bold uppercase tracking-wide text-foreground-muted">
              <th scope="col" className="py-2 pr-4">Grupo</th>
              {DISTANCES.map((d) => (
                <th key={d} scope="col" className="py-2 pr-4">
                  {d} km
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GROUPS.map((group) => (
              <tr key={group}>
                <th scope="row" className="py-3 pr-4 text-left font-semibold text-foreground">
                  {GROUP_LABELS[group]}
                </th>
                {DISTANCES.map((distance) => {
                  if (group === 'beginner' && (distance === '21' || distance === '42')) {
                    return (
                      <td key={distance} className="py-3 pr-4 text-xs text-foreground-muted">
                        usa 10 km
                      </td>
                    )
                  }
                  return (
                    <td key={distance} className="py-3 pr-4 align-top">
                      <CapCell
                        value={draft.volumeCaps?.[group]?.[distance]}
                        published={method.published.params.volumeCaps?.[group]?.[distance]}
                        label={`Teto ${GROUP_LABELS[group]} ${distance} km`}
                        serverError={findFieldError(fieldErrors, capCandidates(group, distance))}
                        onChange={(v) => onChangeCap(group, distance, v)}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

interface CapCellProps {
  value: number | undefined
  published: number | undefined
  label: string
  serverError: string | null
  onChange: (value: number) => void
}

function CapCell({ value, published, label, serverError, onChange }: CapCellProps) {
  const [parseError, setParseError] = useState<string | null>(null)
  const error = parseError ?? serverError
  const differs = value !== published

  return (
    <div className={cn('rounded-lg p-1', differs && 'bg-accent/[0.06]')}>
      <ParamValueInput
        value={value ?? NaN}
        spec={{ unit: 'min', integer: false }}
        ariaLabel={label}
        hasError={Boolean(error)}
        onCommit={onChange}
        onParseError={setParseError}
      />
      {differs && typeof published === 'number' && (
        <button
          type="button"
          onClick={() => onChange(published)}
          className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-foreground-muted hover:text-foreground"
          title="Voltar ao valor publicado"
        >
          <Undo2 className="h-3 w-3" />
          Publicada: {formatNumber(published, 0)}
        </button>
      )}
      {error && <p className="mt-1 text-[11px] text-red-400">{error}</p>}
    </div>
  )
}
