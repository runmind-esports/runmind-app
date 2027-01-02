'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'
import { MIN_AVAILABLE_DAYS, WEEKDAYS } from '../utils/trainingDays'

interface AvailableDaysInputProps {
  value: string[]
  onChange: (days: string[]) => void
  runsPerWeek: number
  dayNames: string[]
  countLabel: string
  minLabel: string
}

// One toggle per weekday (all on by default), then how many free days
// there are and how many become runs, or the minimum when fewer than 3.
export function AvailableDaysInput({ value, onChange, runsPerWeek, dayNames, countLabel, minLabel }: AvailableDaysInputProps) {
  const enough = value.length >= MIN_AVAILABLE_DAYS
  const runs = Math.min(runsPerWeek, value.length)

  function toggle(day: string) {
    onChange(value.includes(day) ? value.filter((d) => d !== day) : [...value, day])
  }

  return (
    <div className="flex flex-col gap-2">
      {WEEKDAYS.map((day, i) => {
        const selected = value.includes(day)
        return (
          <button
            key={day}
            type="button"
            role="checkbox"
            aria-checked={selected}
            onClick={() => toggle(day)}
            className={cn(
              'rounded-2xl px-4 py-3 w-full text-left text-sm font-bold transition-all duration-200 flex items-center justify-between',
              selected
                ? 'bg-gradient-to-br from-[var(--ob-green)] to-[var(--ob-green-dark)] text-[var(--ob-bg)] shadow-[0_8px_18px_-6px_var(--ob-green-glow)]'
                : 'bg-white/[0.03] border-[1.5px] border-[var(--ob-chip-border)] text-[var(--ob-text)] hover:border-[var(--ob-chip-border-hover)] hover:bg-white/[0.06]',
            )}
          >
            <span>{dayNames[i]}</span>
            {selected && <Check size={16} strokeWidth={3} className="flex-shrink-0" />}
          </button>
        )
      })}
      <p
        aria-live="polite"
        className={cn('mt-2 text-center text-[13px] font-semibold', enough ? 'text-[var(--ob-green)]' : 'text-red-400')}
      >
        {enough ? countLabel.replace('{free}', String(value.length)).replace('{runs}', String(runs)) : minLabel}
      </p>
    </div>
  )
}
