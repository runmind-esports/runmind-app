'use client'

import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface OptionButtonProps {
  label: string
  selected: boolean
  onClick: () => void
}

export function OptionButton({ label, selected, onClick }: OptionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'rounded-2xl px-3 py-3.5 w-full text-[13px] font-bold text-center leading-tight transition-all duration-200 min-h-[48px]',
        'flex items-center justify-center gap-1.5',
        selected
          ? 'bg-gradient-to-br from-[var(--ob-green)] to-[var(--ob-green-dark)] text-[var(--ob-bg)] shadow-[0_8px_18px_-6px_var(--ob-green-glow)] motion-safe:animate-scale-bounce'
          : 'bg-white/[0.03] border-[1.5px] border-[var(--ob-chip-border)] text-[var(--ob-text)] hover:border-[var(--ob-chip-border-hover)] hover:bg-white/[0.06]',
      )}
    >
      <span>{label}</span>
      {selected && <Check size={14} strokeWidth={3} className="flex-shrink-0 motion-safe:animate-check-pop" />}
    </button>
  )
}
