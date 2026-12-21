'use client'

import { LaunchCountdown } from './LaunchCountdown'

interface PelotaoCTAProps {
  title?: string
  text?: string
  buttonText?: string
  theme?: 'light' | 'dark'
  onOpen: () => void
  className?: string
}

export function PelotaoCTA({
  title = 'Faça parte do primeiro pelotão!',
  text = 'Garanta seu lugar entre os primeiros corredores da Runmind.',
  buttonText = 'Quero fazer parte',
  theme = 'light',
  onOpen,
  className = '',
}: PelotaoCTAProps) {
  const isDark = theme === 'dark'

  return (
    <div
      className={`rounded-2xl sm:rounded-3xl px-6 sm:px-10 py-10 sm:py-14 text-center flex flex-col items-center gap-5 sm:gap-6 ${
        isDark
          ? 'bg-white/[0.04] border border-white/[0.07]'
          : 'bg-white border-[1.5px] border-[rgba(20,22,46,0.08)] shadow-[0_8px_32px_rgba(20,22,46,0.06)]'
      } ${className}`}
    >
      <div>
        <h3 className={`font-display font-bold text-[22px] sm:text-[26px] tracking-tight mb-2 ${isDark ? 'text-white' : 'text-[#14162E]'}`}>
          {title}
        </h3>
        <p className={`text-[13.5px] sm:text-sm font-light leading-relaxed max-w-[420px] mx-auto ${isDark ? 'text-white/45' : 'text-[#6B7088]'}`}>
          {text}
        </p>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#00DB4D] px-7 sm:px-9 py-3.5 sm:py-4 text-[14px] sm:text-[15px] font-bold text-[#14162E] transition-all shadow-[0_4px_20px_rgba(0,219,77,0.3)] hover:-translate-y-0.5 hover:shadow-[0_8px_28px_rgba(0,219,77,0.4)]"
      >
        {buttonText}
      </button>
      <LaunchCountdown theme={theme} />
    </div>
  )
}
