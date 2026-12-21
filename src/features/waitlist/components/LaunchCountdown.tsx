'use client'

import { useEffect, useState } from 'react'

// Official launch: 04/01/2027, 00:00 in Brasília time
export const LAUNCH_DATE = new Date('2027-01-04T00:00:00-03:00')

interface LaunchCountdownProps {
  dark?: boolean
  align?: 'start' | 'center'
}

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(now: number): TimeLeft | null {
  const diff = LAUNCH_DATE.getTime() - now
  if (diff <= 0) return null
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff / 3_600_000) % 24),
    minutes: Math.floor((diff / 60_000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

export function LaunchCountdown({ dark = false, align = 'start' }: LaunchCountdownProps) {
  // Start empty so server and client render the same markup, then tick every second
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null | undefined>(undefined)

  useEffect(() => {
    const tick = () => setTimeLeft(getTimeLeft(Date.now()))
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [])

  if (timeLeft === null) return null

  const units = [
    { label: 'dias', value: timeLeft?.days },
    { label: 'horas', value: timeLeft?.hours },
    { label: 'min', value: timeLeft?.minutes },
    { label: 'seg', value: timeLeft?.seconds },
  ]

  return (
    <div
      className={`flex flex-col gap-2 ${align === 'center' ? 'items-center text-center' : 'items-center text-center sm:items-start sm:text-left'}`}
      role="timer"
      aria-label="Contagem regressiva para o lançamento em 04/01/2027"
    >
      <span className={`text-[11px] sm:text-[12px] font-semibold ${dark ? 'text-white/60' : 'text-[#6B7088]'}`}>
        Lançamento em 04/01/2027 · garanta uma das 100 primeiras vagas
      </span>
      <div className="flex gap-1.5 sm:gap-2">
        {units.map((unit) => (
          <div
            key={unit.label}
            className={`flex min-w-[52px] flex-col items-center rounded-lg px-2 py-1.5 ${
              dark ? 'bg-white/[0.08] border border-white/10' : 'bg-[#F5F6F7] border border-[rgba(20,22,46,0.08)]'
            }`}
          >
            <span className={`font-display text-[18px] sm:text-[20px] font-bold leading-none tabular-nums ${dark ? 'text-white' : 'text-[#14162E]'}`}>
              {unit.value === undefined ? '--' : String(unit.value).padStart(2, '0')}
            </span>
            <span className={`mt-1 text-[9px] font-semibold uppercase tracking-[0.12em] ${dark ? 'text-white/45' : 'text-[#6B7088]'}`}>
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
