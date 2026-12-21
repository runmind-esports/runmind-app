'use client'

import { cn } from '@/lib/utils'

interface ScaleInputProps {
  value: number | null
  onChange: (value: number) => void
  labels: string[]
}

export function ScaleInput({ value, onChange, labels }: ScaleInputProps) {
  return (
    <div role="radiogroup" className="flex gap-2 justify-between">
      {labels.map((label, index) => {
        const scaleValue = index + 1
        const isSelected = value === scaleValue

        return (
          <div
            key={scaleValue}
            className={cn('flex flex-col items-center gap-1.5 option-stagger-item motion-safe:animate-option-fade-in', `stagger-delay-${index + 1}`)}
          >
            <button
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(scaleValue)}
              className={cn(
                'w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-200',
                isSelected
                  ? 'bg-gradient-to-br from-[var(--ob-green)] to-[var(--ob-green-dark)] text-[var(--ob-bg)] shadow-[0_8px_18px_-6px_var(--ob-green-glow)] motion-safe:animate-scale-bounce'
                  : 'bg-white/[0.03] border-[1.5px] border-[var(--ob-chip-border)] text-[var(--ob-text)]',
              )}
            >
              {scaleValue}
            </button>
            <span className="text-[10px] text-[var(--ob-muted)] text-center leading-tight max-w-[54px]">
              {label}
            </span>
          </div>
        )
      })}
    </div>
  )
}
