'use client'

import { useState } from 'react'
import { getTranslations } from '../i18n/translations'

export function WelcomeStep({
  name,
  onConfirm,
}: {
  name: string
  onConfirm: (name: string) => void
}) {
  const t = getTranslations()
  const [inputName, setInputName] = useState(name)
  const [nameError, setNameError] = useState('')

  const handleConfirm = () => {
    if (!inputName.trim()) {
      setNameError(t.welcome.nameRequired)
      return
    }
    setNameError('')
    onConfirm(inputName.trim())
  }

  return (
    <>
      <div className="relative -mx-6 -mt-8 mb-5 h-[36vh] min-h-[180px] max-h-[280px] overflow-hidden rounded-b-[26px]">
        <img
          src="/images/onboarding-runner.jpg"
          alt="Corredora ao pôr do sol"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--ob-bg)] via-[var(--ob-bg)]/10 to-transparent" />
      </div>

      <div className="rounded-[26px] border border-[var(--ob-border)] bg-[var(--ob-card)] backdrop-blur-md p-6 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold font-display leading-[1.2] text-[var(--ob-text)] motion-safe:animate-fade-in-up">
            {t.welcome.greeting.replace('{name}', inputName || '...')}
          </h1>
          <p className="mt-2 text-base text-[var(--ob-muted)] leading-relaxed">
            {t.welcome.subtitle}
          </p>
        </div>

        <div>
          <label
            htmlFor="onboarding-name"
            className="block text-xs font-bold tracking-[0.04em] text-[var(--ob-muted)] mb-1.5"
          >
            {t.welcome.nameLabel}
          </label>
          <input
            id="onboarding-name"
            type="text"
            value={inputName}
            onChange={(e) => {
              setInputName(e.target.value)
              if (nameError) setNameError('')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleConfirm()
            }}
            placeholder={t.welcome.namePlaceholder}
            className={`w-full px-4 py-3 bg-white/[0.03] border-[1.5px] rounded-xl text-base text-[var(--ob-text)] placeholder:text-[var(--ob-muted-dim)] outline-none transition-all focus:border-[var(--ob-green)] focus:shadow-[0_0_0_4px_var(--ob-green-soft)] ${
              nameError ? 'border-red-400' : 'border-[var(--ob-chip-border)]'
            }`}
          />
          {nameError && (
            <p className="mt-1 text-xs text-red-400">{nameError}</p>
          )}
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="w-full py-3.5 bg-[var(--ob-green)] text-[var(--ob-bg)] rounded-xl text-sm font-bold font-display tracking-tight shadow-[0_4px_16px_var(--ob-green-glow)] transition-all hover:bg-[var(--ob-green-dark)] hover:-translate-y-px active:motion-safe:animate-button-press"
        >
          {t.welcome.cta}
        </button>
      </div>
    </>
  )
}
