'use client'

import { useState } from 'react'
import { Undo2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { ParamValueInput } from './ParamValueInput'
import { GRUPO_LABELS, formatNumber } from '../utils/format'
import { findFieldError, tetoCandidates } from '../utils/params'
import type { DistanciaTeto, Grupo, MetodoResponse, Params } from '../types/method.types'

const GRUPOS: Grupo[] = ['iniciante', 'intermediario', 'avancado']
const DISTANCIAS: DistanciaTeto[] = ['5', '10', '21', '42']

interface VolumeCapTabProps {
  metodo: MetodoResponse
  draft: Params
  fieldErrors: Record<string, string> | null
  onChangeTeto: (grupo: Grupo, dist: DistanciaTeto, value: number) => void
}

// Teto de volume — weekly volume cap (min) per group × target distance.
// The iniciante has no 21/42 km cap: it always uses the 10 km one.
export function VolumeCapTab({ metodo, draft, fieldErrors, onChangeTeto }: VolumeCapTabProps) {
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
              {DISTANCIAS.map((d) => (
                <th key={d} scope="col" className="py-2 pr-4">
                  {d} km
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {GRUPOS.map((grupo) => (
              <tr key={grupo}>
                <th scope="row" className="py-3 pr-4 text-left font-semibold text-foreground">
                  {GRUPO_LABELS[grupo]}
                </th>
                {DISTANCIAS.map((dist) => {
                  if (grupo === 'iniciante' && (dist === '21' || dist === '42')) {
                    return (
                      <td key={dist} className="py-3 pr-4 text-xs text-foreground-muted">
                        usa 10 km
                      </td>
                    )
                  }
                  return (
                    <td key={dist} className="py-3 pr-4 align-top">
                      <TetoCell
                        value={draft.tetoVolume?.[grupo]?.[dist]}
                        published={metodo.publicada.params.tetoVolume?.[grupo]?.[dist]}
                        label={`Teto ${GRUPO_LABELS[grupo]} ${dist} km`}
                        serverError={findFieldError(fieldErrors, tetoCandidates(grupo, dist))}
                        onChange={(v) => onChangeTeto(grupo, dist, v)}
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

interface TetoCellProps {
  value: number | undefined
  published: number | undefined
  label: string
  serverError: string | null
  onChange: (value: number) => void
}

function TetoCell({ value, published, label, serverError, onChange }: TetoCellProps) {
  const [parseError, setParseError] = useState<string | null>(null)
  const error = parseError ?? serverError
  const differs = value !== published

  return (
    <div className={cn('rounded-lg p-1', differs && 'bg-accent/[0.06]')}>
      <ParamValueInput
        value={value ?? NaN}
        spec={{ unidade: 'min', inteiro: false }}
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
