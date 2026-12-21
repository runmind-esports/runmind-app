'use client'

import { ChevronUp, ChevronDown } from 'lucide-react'

interface TimeInputProps {
  valueSeconds: number | null
  onChange: (totalSeconds: number) => void
  onSkip: () => void
  skipped: boolean
  skipLabel: string
  minutesLabel: string
  secondsLabel: string
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v))
}

export function TimeInput({
  valueSeconds,
  onChange,
  onSkip,
  skipped,
  skipLabel,
  minutesLabel,
  secondsLabel,
}: TimeInputProps) {
  const minutes = valueSeconds ? Math.floor(valueSeconds / 60) : null
  const seconds = valueSeconds ? valueSeconds % 60 : null

  const update = (nextMinutes: number | null, nextSeconds: number | null) => {
    const m = nextMinutes ?? 0
    const s = nextSeconds ?? 0
    onChange(m * 60 + s)
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div
        className={`flex items-center gap-3 transition-opacity duration-200 ${skipped ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}
      >
        <TimeUnit
          value={minutes}
          label={minutesLabel}
          onIncrement={() => update(clamp((minutes ?? 0) + 1, 0, 90), seconds)}
          onDecrement={() => update(clamp((minutes ?? 0) - 1, 0, 90), seconds)}
          onInput={(v) => update(v === null ? null : clamp(v, 0, 90), seconds)}
        />
        <span className="font-display font-bold text-3xl text-[var(--ob-muted-dim)] pb-5">:</span>
        <TimeUnit
          value={seconds}
          label={secondsLabel}
          onIncrement={() => update(minutes, clamp((seconds ?? 0) + 1, 0, 59))}
          onDecrement={() => update(minutes, clamp((seconds ?? 0) - 1, 0, 59))}
          onInput={(v) => update(minutes, v === null ? null : clamp(v, 0, 59))}
        />
      </div>

      <button
        type="button"
        onClick={onSkip}
        className={`text-sm font-semibold underline underline-offset-2 transition-colors ${
          skipped ? 'text-[var(--ob-green)]' : 'text-[var(--ob-muted)] hover:text-[var(--ob-text)]'
        }`}
      >
        {skipLabel}
      </button>
    </div>
  )
}

function TimeUnit({
  value,
  label,
  onIncrement,
  onDecrement,
  onInput,
}: {
  value: number | null
  label: string
  onIncrement: () => void
  onDecrement: () => void
  onInput: (v: number | null) => void
}) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        onClick={onIncrement}
        className="text-[var(--ob-muted-dim)] hover:text-[var(--ob-green)] transition-colors"
        aria-label={`Aumentar ${label}`}
      >
        <ChevronUp size={18} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        value={value ?? ''}
        onChange={(e) => onInput(e.target.value === '' ? null : Number(e.target.value))}
        placeholder="00"
        className="w-[72px] rounded-2xl bg-[var(--ob-card-solid)] border-[1.5px] border-[var(--ob-chip-border)] px-2 py-3 text-[32px] font-display font-bold text-center text-[var(--ob-text)] placeholder:text-[var(--ob-muted-dim)] focus:outline-none focus:border-[var(--ob-green)] focus:shadow-[0_0_0_3px_var(--ob-green-soft)] transition-all [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={onDecrement}
        className="text-[var(--ob-muted-dim)] hover:text-[var(--ob-green)] transition-colors"
        aria-label={`Diminuir ${label}`}
      >
        <ChevronDown size={18} />
      </button>
      <span className="text-[10px] font-semibold text-[var(--ob-muted)] uppercase tracking-wide">{label}</span>
    </div>
  )
}
