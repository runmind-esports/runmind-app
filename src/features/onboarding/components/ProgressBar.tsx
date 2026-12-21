'use client'

import { cn } from '@/lib/utils'

export function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div
      className="flex items-center gap-1.5"
      role="progressbar"
      aria-valuenow={current}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      {Array.from({ length: total }).map((_, i) => {
        const step = i + 1
        const done = step < current
        const now = step === current
        return (
          <span
            key={step}
            className={cn(
              'h-1.5 rounded-full transition-all duration-300',
              now && 'w-6 bg-[var(--ob-green)] shadow-[0_0_0_3px_var(--ob-green-soft)]',
              done && 'w-1.5 bg-[var(--ob-green)]',
              !now && !done && 'w-1.5 bg-[var(--ob-chip-border)]',
            )}
          />
        )
      })}
    </div>
  )
}
