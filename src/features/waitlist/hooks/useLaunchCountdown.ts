import { useEffect, useState } from 'react'
import { LAUNCH_AT } from '../launch'

export interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(): TimeLeft | null {
  const totalSeconds = Math.floor((LAUNCH_AT - Date.now()) / 1000)
  if (totalSeconds <= 0) return null
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor(totalSeconds / 3600) % 24,
    minutes: Math.floor(totalSeconds / 60) % 60,
    seconds: totalSeconds % 60,
  }
}

// `timeLeft` stays null until mount: the server has no reason to agree with
// the visitor's clock down to the second.
export function useLaunchCountdown(): { timeLeft: TimeLeft | null; hasLaunched: boolean } {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null)
  const [hasLaunched, setHasLaunched] = useState(false)

  useEffect(() => {
    const tick = () => {
      const next = getTimeLeft()
      setTimeLeft(next)
      if (!next) {
        setHasLaunched(true)
        clearInterval(interval)
      }
    }
    const interval = setInterval(tick, 1000)
    tick()
    return () => clearInterval(interval)
  }, [])

  return { timeLeft, hasLaunched }
}
