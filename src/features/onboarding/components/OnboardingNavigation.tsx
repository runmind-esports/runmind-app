'use client'

import { ArrowRight, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { getTranslations } from '../i18n/translations'

export function OnboardingNavigation({
  onNext,
  isLast,
  isSubmitting,
  canProceed,
}: {
  onNext: () => void
  isLast: boolean
  isSubmitting: boolean
  canProceed: boolean
}) {
  const t = getTranslations()
  const disabled = !canProceed || isSubmitting

  return (
    <div
      className="flex justify-end mt-6 pb-4"
      onKeyDown={(e) => {
        if (e.key === 'Enter' && canProceed && !isSubmitting) onNext()
      }}
    >
      <button
        type="button"
        onClick={onNext}
        disabled={disabled}
        className={cn(
          'flex items-center justify-center gap-2 rounded-full font-bold font-display text-sm tracking-tight transition-all',
          isLast ? 'px-7 py-4' : 'w-14 h-14',
          disabled
            ? 'bg-[var(--ob-chip-border)] text-[var(--ob-muted-dim)] cursor-not-allowed'
            : 'bg-[var(--ob-green)] text-[var(--ob-bg)] shadow-[0_10px_24px_-8px_var(--ob-green-glow)] hover:-translate-y-0.5 active:motion-safe:animate-button-press',
        )}
      >
        {isSubmitting ? (
          <Loader2 size={20} className="animate-spin" />
        ) : isLast ? (
          <>
            {t.navigation.submit}
            <ArrowRight size={16} />
          </>
        ) : (
          <ArrowRight size={20} />
        )}
      </button>
    </div>
  )
}
