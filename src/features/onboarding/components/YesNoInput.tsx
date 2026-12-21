'use client'

import { ThumbsUp, ThumbsDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface YesNoInputProps {
  value: boolean | null
  onChange: (value: boolean) => void
  yesLabel: string
  noLabel: string
}

export function YesNoInput({ value, onChange, yesLabel, noLabel }: YesNoInputProps) {
  const base = 'w-full rounded-2xl px-4 py-4 text-sm font-bold transition-all duration-200 min-h-[52px] flex items-center justify-center gap-2'
  const selectedCls = 'bg-gradient-to-br from-[var(--ob-green)] to-[var(--ob-green-dark)] text-[var(--ob-bg)] shadow-[0_8px_18px_-6px_var(--ob-green-glow)] motion-safe:animate-scale-bounce'
  const idleCls = 'bg-white/[0.03] border-[1.5px] border-[var(--ob-chip-border)] text-[var(--ob-text)] hover:border-[var(--ob-chip-border-hover)] hover:bg-white/[0.06]'

  return (
    <div className="flex gap-3">
      <div className="flex-1 option-stagger-item motion-safe:animate-option-fade-in stagger-delay-1">
        <button type="button" onClick={() => onChange(true)} className={cn(base, value === true ? selectedCls : idleCls)}>
          <ThumbsUp size={16} />
          <span>{yesLabel}</span>
        </button>
      </div>
      <div className="flex-1 option-stagger-item motion-safe:animate-option-fade-in stagger-delay-2">
        <button type="button" onClick={() => onChange(false)} className={cn(base, value === false ? selectedCls : idleCls)}>
          <ThumbsDown size={16} />
          <span>{noLabel}</span>
        </button>
      </div>
    </div>
  )
}
