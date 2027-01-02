'use client'

import { getTranslations } from '../i18n/translations'
import { Test3kmIcon } from '../assets'

interface Teste3kmIntroStepProps {
  healthAcknowledged: boolean
  onHealthAcknowledgedChange: (checked: boolean) => void
  onDone: () => void
  onLater: () => void
  isSubmitting: boolean
}

// Explains the 3km test before asking for its result, so the time input
// doesn't land as a surprise. "Vou fazer depois" finishes onboarding with
// no result, the same path as the input screen's skip link. Both buttons
// need the health notice checkbox: either way the person will do the test.
export function Teste3kmIntroStep({
  healthAcknowledged,
  onHealthAcknowledgedChange,
  onDone,
  onLater,
  isSubmitting,
}: Teste3kmIntroStepProps) {
  const t = getTranslations().questions.teste3kmIntro
  const isDisabled = isSubmitting || !healthAcknowledged

  return (
    <div className="rounded-[26px] border border-[var(--ob-border)] bg-[var(--ob-card)] backdrop-blur-md p-6">
      <div className="w-14 h-14 rounded-2xl bg-[#F2F3F7] flex items-center justify-center mb-4 motion-safe:animate-fade-in-up">
        <Test3kmIcon size={32} />
      </div>

      <h2 className="text-xl font-bold font-display leading-[1.3] text-[var(--ob-text)] text-balance">
        {t.question}
      </h2>
      <p className="mt-2 text-sm text-[var(--ob-muted)]">{t.hint}</p>

      <ul className="mt-3 flex flex-col gap-1.5 text-sm text-[var(--ob-muted)] list-disc pl-5">
        {t.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ul>

      <p className="mt-3 rounded-xl border border-[var(--ob-chip-border)] px-3 py-2 text-xs text-[var(--ob-muted)]">
        {t.healthNote}
      </p>

      <label className="mt-4 flex items-start gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={healthAcknowledged}
          onChange={(e) => onHealthAcknowledgedChange(e.target.checked)}
          className="mt-0.5 w-5 h-5 flex-shrink-0 accent-[var(--ob-green)]"
        />
        <span className="text-sm leading-relaxed text-[var(--ob-text)]">{t.healthAck}</span>
      </label>

      <div className="mt-6 flex flex-col gap-3">
        <button
          type="button"
          onClick={onDone}
          disabled={isDisabled}
          className="w-full rounded-full px-6 py-4 font-bold font-display text-sm bg-[var(--ob-green)] text-[var(--ob-bg)] shadow-[0_10px_24px_-8px_var(--ob-green-glow)] hover:-translate-y-0.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:translate-y-0"
        >
          {t.doneCta}
        </button>
        <button
          type="button"
          onClick={onLater}
          disabled={isDisabled}
          className="w-full rounded-full px-6 py-4 font-bold font-display text-sm border-[1.5px] border-[var(--ob-chip-border)] text-[var(--ob-text)] hover:border-[var(--ob-green)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {t.laterCta}
        </button>
        <p className="text-xs text-[var(--ob-muted)] text-center">{t.laterHint}</p>
      </div>
    </div>
  )
}
