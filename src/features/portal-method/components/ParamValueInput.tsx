'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { fromDisplay, toDisplay, unitLabel } from '../utils/format'
import type { ParamSpec } from '../types/method.types'

interface ParamValueInputProps {
  value: number
  spec: Pick<ParamSpec, 'unidade' | 'inteiro'>
  hasError?: boolean
  ariaLabel: string
  onCommit: (value: number) => void
  onParseError?: (message: string | null) => void
  className?: string
}

// Text input that edits a stored param in its display form: percents as
// "70" (stored 0.7), s/km as "5:55" (stored 355). Keeps its own text while
// typing and commits on blur/Enter, so partial input ("5:") never reaches
// the draft.
export function ParamValueInput({
  value,
  spec,
  hasError,
  ariaLabel,
  onCommit,
  onParseError,
  className,
}: ParamValueInputProps) {
  const [text, setText] = useState(() => toDisplay(value, spec.unidade))
  const focusedRef = useRef(false)

  useEffect(() => {
    if (!focusedRef.current) setText(toDisplay(value, spec.unidade))
  }, [value, spec.unidade])

  const commit = () => {
    const parsed = fromDisplay(text, spec)
    if ('error' in parsed) {
      onParseError?.(parsed.error)
      return
    }
    onParseError?.(null)
    if (parsed.value !== value) onCommit(parsed.value)
    setText(toDisplay(parsed.value, spec.unidade))
  }

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      <input
        value={text}
        inputMode={spec.unidade === 's/km' ? 'text' : 'decimal'}
        aria-label={ariaLabel}
        aria-invalid={hasError || undefined}
        onFocus={() => {
          focusedRef.current = true
        }}
        onChange={(e) => setText(e.target.value)}
        onBlur={() => {
          focusedRef.current = false
          commit()
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            commit()
          }
        }}
        className={cn(
          'w-20 rounded-lg bg-background-tertiary px-2.5 py-1.5 text-right text-sm font-semibold tabular-nums text-foreground outline-none ring-1 ring-transparent focus:ring-accent',
          hasError && 'ring-red-500/70'
        )}
      />
      <span className="text-xs text-foreground-muted whitespace-nowrap">{unitLabel(spec.unidade)}</span>
    </div>
  )
}
