'use client'

import { useEffect, useState } from 'react'

// Fixed launch moment expressed with its own UTC-03:00 offset, so this
// never depends on the visitor's or the server's local timezone.
const LAUNCH_AT = new Date('2027-01-04T00:00:00-03:00').getTime()

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(): TimeLeft | null {
  const diff = LAUNCH_AT - Date.now()
  if (diff <= 0) return null
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

function pad(value: number): string {
  return value.toString().padStart(2, '0')
}

interface LaunchCountdownProps {
  theme?: 'light' | 'dark'
  className?: string
}

export function LaunchCountdown({ theme = 'light', className = '' }: LaunchCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null)
  // Avoids a hydration mismatch -- the server has no reason to agree with
  // the visitor's clock down to the second.
  const [hasMounted, setHasMounted] = useState(false)

  useEffect(() => {
    setHasMounted(true)
    setTimeLeft(getTimeLeft())
    const interval = setInterval(() => setTimeLeft(getTimeLeft()), 1000)
    return () => clearInterval(interval)
  }, [])

  // Disappears once launch has passed -- and never renders server-side.
  if (!hasMounted || !timeLeft) return null

  const isDark = theme === 'dark'
  const units = [
    { value: timeLeft.days, label: 'dias' },
    { value: timeLeft.hours, label: 'h' },
    { value: timeLeft.minutes, label: 'min' },
    { value: timeLeft.seconds, label: 'seg' },
  ]

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
      <div className="flex items-center gap-1.5 sm:gap-2">
        {units.map((unit, i) => (
          <div key={unit.label} className="flex items-center gap-1.5 sm:gap-2">
            <div
              className={`flex flex-col items-center rounded-lg px-2 sm:px-2.5 py-1.5 min-w-[42px] sm:min-w-[48px] ${
                isDark ? 'bg-white/[0.08] border border-white/10' : 'bg-[#14162E]'
              }`}
            >
              <span className="font-display font-bold text-[15px] sm:text-[17px] text-white tabular-nums leading-none">
                {pad(unit.value)}
              </span>
              <span className="text-[8px] sm:text-[9px] font-semibold uppercase tracking-[0.1em] text-white/40 mt-0.5">
                {unit.label}
              </span>
            </div>
            {i < units.length - 1 && (
              <span className={`font-bold ${isDark ? 'text-white/25' : 'text-[#A8ADBE]'}`}>:</span>
            )}
          </div>
        ))}
      </div>
      <p className={`text-[11px] sm:text-[12.5px] font-semibold text-center ${isDark ? 'text-white/55' : 'text-[#14162E]'}`}>
        Lançamento em 04/01/2027 · garanta uma das 100 primeiras vagas
      </p>
    </div>
  )
}
