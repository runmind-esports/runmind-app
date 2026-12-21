import type { TimeLeft } from '../hooks/useLaunchCountdown'

interface LaunchCountdownProps {
  timeLeft: TimeLeft | null
  className?: string
}

const UNITS: { key: keyof TimeLeft; label: string }[] = [
  { key: 'days', label: 'dias' },
  { key: 'hours', label: 'horas' },
  { key: 'minutes', label: 'min' },
  { key: 'seconds', label: 'seg' },
]

export function LaunchCountdown({ timeLeft, className = '' }: LaunchCountdownProps) {
  return (
    <div role="timer" aria-label="Tempo até a largada" className={`flex gap-5 sm:gap-7 ${className}`}>
      {UNITS.map(({ key, label }) => (
        <div key={key} className="min-w-[1.1em] font-condensed text-[52px] font-bold leading-none tabular-nums lg:text-[60px]">
          {/* Dashes hold the space until the visitor's clock is read. */}
          {timeLeft ? String(timeLeft[key]).padStart(2, '0') : '--'}
          <span className="mt-1 block font-landing text-base font-medium">{label}</span>
        </div>
      ))}
    </div>
  )
}
