'use client'

import { ChevronDown, ChevronUp } from 'lucide-react'

interface MinutesInputProps {
  // null = unanswered; MINUTES_UNKNOWN = "não sei"
  value: number | null
  onChange: (minutes: number | null) => void
  onUnknown: () => void
  unknownLabel: string
  minutesLabel: string
  max?: number
}

// Sentinel kept in the answers map for "não sei" — sent to the API as null.
export const MINUTES_UNKNOWN = -1

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

// Single minutes field in the same style as <TimeInput>, with a
// "não sei" option (e.g. longest run in the last 30 days).
export function MinutesInput({ value, onChange, onUnknown, unknownLabel, minutesLabel, max = 600 }: MinutesInputProps) {
  const unknown = value === MINUTES_UNKNOWN
  const minutes = value !== null && value >= 0 ? value : null

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className={`flex flex-col items-center gap-1.5 transition-opacity duration-200 ${unknown ? 'opacity-40' : 'opacity-100'}`}
      >
        <button
          type="button"
          onClick={() => onChange(clamp((minutes ?? 0) + 5, 0, max))}
          className="text-[var(--ob-muted-dim)] hover:text-[var(--ob-green)] transition-colors"
          aria-label={`Aumentar ${minutesLabel}`}
        >
          <ChevronUp size={18} />
        </button>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={minutes ?? ''}
          onChange={(e) => {
            if (e.target.value === '') {
              onChange(null)
              return
            }
            onChange(clamp(Math.round(Number(e.target.value) || 0), 0, max))
          }}
          placeholder="00"
          aria-label={minutesLabel}
          className="w-[96px] rounded-2xl bg-[var(--ob-card-solid)] border-[1.5px] border-[var(--ob-chip-border)] px-2 py-3 text-[32px] font-display font-bold text-center text-[var(--ob-text)] placeholder:text-[var(--ob-muted-dim)] focus:outline-none focus:border-[var(--ob-green)] focus:shadow-[0_0_0_3px_var(--ob-green-soft)] transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
        />
        <button
          type="button"
          onClick={() => onChange(clamp((minutes ?? 0) - 5, 0, max))}
          className="text-[var(--ob-muted-dim)] hover:text-[var(--ob-green)] transition-colors"
          aria-label={`Diminuir ${minutesLabel}`}
        >
          <ChevronDown size={18} />
        </button>
        <span className="text-[10px] font-semibold text-[var(--ob-muted)] uppercase tracking-wide">{minutesLabel}</span>
      </div>

      <button
        type="button"
        onClick={onUnknown}
        className={`text-sm font-semibold underline underline-offset-2 transition-colors ${
          unknown ? 'text-[var(--ob-green)]' : 'text-[var(--ob-muted)] hover:text-[var(--ob-text)]'
        }`}
      >
        {unknownLabel}
      </button>
    </div>
  )
}
