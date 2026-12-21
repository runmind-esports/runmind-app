'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChipSelectProps {
  options: { key: string; label: string }[]
  value: string[]
  onChange: (next: string[]) => void
  multi?: boolean
}

export function ChipSelect({ options, value, onChange, multi = true }: ChipSelectProps) {
  const toggle = (key: string) => {
    if (!multi) {
      onChange([key])
      return
    }
    onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key])
  }

  return (
    <div className="grid grid-cols-2 gap-2.5">
      {options.map(({ key, label }) => {
        const selected = value.includes(key)
        return (
          <button
            key={key}
            type="button"
            onClick={() => toggle(key)}
            aria-pressed={selected}
            className={cn(
              'inline-flex items-center justify-center gap-1.5 rounded-2xl px-3 py-3.5 min-h-[48px] text-[13px] font-bold text-center leading-tight transition-all',
              selected
                ? 'bg-gradient-to-br from-[var(--ob-green)] to-[var(--ob-green-dark)] text-[var(--ob-bg)] shadow-[0_8px_18px_-6px_var(--ob-green-glow)] motion-safe:animate-scale-bounce'
                : 'bg-white/[0.03] border-[1.5px] border-[var(--ob-chip-border)] text-[var(--ob-text)] hover:border-[var(--ob-chip-border-hover)] hover:bg-white/[0.06]',
            )}
          >
            {selected && <Check size={14} strokeWidth={3} className="flex-shrink-0" />}
            {label}
          </button>
        )
      })}
    </div>
  )
}
