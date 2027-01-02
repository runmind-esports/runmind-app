'use client'

import { Link2, Check } from 'lucide-react'
import { getTranslations } from '../i18n/translations'
import { useStrava } from '@/features/strava/hooks/useStrava'
import { useGarmin } from '@/features/garmin/hooks/useGarmin'

// Google Health isn't in this picker: Google hasn't approved the app's
// verification yet, so it can't be offered in production (it's still
// fine in Settings behind GOOGLE_INTEGRATION_ENABLED once that clears —
// this step just doesn't surface it during onboarding in the meantime).
function StravaIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#FFFFFF"
        d="M15.387 17.944l-2.089-4.116h-3.065L15.387 24l5.15-10.172h-3.066m-7.008-5.599l2.836 5.598h4.172L10.463 0l-7 13.828h4.169z"
      />
    </svg>
  )
}
function GarminIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#FFFFFF"
        d="M12 3.2 L21.4 20.3 Q21.8 21 21 21 L3 21 Q2.2 21 2.6 20.3 L11.2 3.2 Q11.6 2.5 12 3.2 Z"
      />
    </svg>
  )
}

interface IntegrationsStepProps {
  questionIndex: number
  stepNumber?: number
  totalSteps?: number
  value: string[]
  onChange: (keys: string[]) => void
}

export function IntegrationsStep({ questionIndex, stepNumber, totalSteps, value, onChange }: IntegrationsStepProps) {
  const t = getTranslations()
  const strava = useStrava()
  const garmin = useGarmin()

  const options = [
    { key: 'strava', name: 'Strava', tile: '#FC4C02', desc: 'Sincronize suas corridas, rotas e histórico', icon: <StravaIcon />, isConnected: strava.isConnected },
    { key: 'garmin', name: 'Garmin', tile: '#007CC3', desc: 'Atividades, sono e VO2max do seu relógio', icon: <GarminIcon />, isConnected: garmin.isConnected },
  ]

  function toggle(key: string) {
    onChange(value.includes(key) ? value.filter((k) => k !== key) : [...value, key])
  }

  return (
    <div className="rounded-[26px] border border-[var(--ob-border)] bg-[var(--ob-card)] backdrop-blur-md p-6">
      <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[var(--ob-muted-dim)]">
        {t.navigation.progress
          .replace('{n}', String(stepNumber ?? questionIndex + 1))
          .replace('{total}', String(totalSteps ?? questionIndex + 1))}
      </span>

      <div className="w-14 h-14 rounded-2xl bg-[#F2F3F7] flex items-center justify-center mt-3 mb-4 motion-safe:animate-fade-in-up">
        <Link2 size={28} color="#14162E" />
      </div>

      <h2 className="text-xl font-bold font-display leading-[1.3] text-[var(--ob-text)] text-balance">
        Quer conectar algum app agora?
      </h2>
      <p className="mt-2 text-sm text-[var(--ob-muted)]">
        Isso ajuda a Kili a te acompanhar no dia a dia. Pode conectar mais de um, ou pular e fazer isso depois em Configurações.
      </p>

      <div className="mt-6 flex flex-col gap-2.5">
        {options.map((opt) => {
          const checked = opt.isConnected || value.includes(opt.key)
          const disabled = opt.isConnected
          return (
            <button
              key={opt.key}
              type="button"
              disabled={disabled}
              aria-pressed={checked}
              onClick={() => toggle(opt.key)}
              className={`flex items-center gap-3.5 w-full p-3.5 rounded-2xl border-[1.5px] text-left transition-all ${
                checked
                  ? 'border-[var(--ob-green)]/55 bg-[var(--ob-green-soft)]'
                  : 'border-[var(--ob-chip-border)] bg-white/[0.02] hover:border-[var(--ob-chip-border-hover)]'
              } ${disabled ? 'cursor-default' : 'cursor-pointer'}`}
            >
              <span
                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: opt.tile }}
              >
                {opt.icon}
              </span>
              <span className="flex-1 min-w-0">
                <span className="flex items-center gap-2">
                  <span className="font-display font-bold text-sm text-[var(--ob-text)]">{opt.name}</span>
                  {opt.isConnected && (
                    <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--ob-green)]">
                      Já conectado
                    </span>
                  )}
                </span>
                <span className="block text-xs text-[var(--ob-muted)] mt-0.5">{opt.desc}</span>
              </span>
              <span
                className={`w-6 h-6 rounded-full border-[1.5px] flex items-center justify-center flex-shrink-0 transition-colors ${
                  checked ? 'bg-[var(--ob-green)] border-[var(--ob-green)]' : 'border-[var(--ob-chip-border)]'
                }`}
              >
                {checked && <Check className="w-3.5 h-3.5 text-[var(--ob-bg)]" strokeWidth={3} />}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
