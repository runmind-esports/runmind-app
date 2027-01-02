'use client'

import { useRef } from 'react'
import { CalendarDays, Check, Clock } from 'lucide-react'
import { cn } from '@/lib/utils'

// How far ahead a start date can be picked (same as the app).
export const PLAN_START_MAX_DAYS = 28

// Answer value for "Agora" (no date sent: the backend picks the start).
export const PLAN_START_NOW = 'now'

interface PlanStartInputProps {
  // PLAN_START_NOW, a YYYY-MM-DD date, or null (treated as "Agora")
  value: string | null
  onChange: (value: string) => void
  nowLabel: string
  pickLabel: string
  pickHint: string
  startsOnLabel: string
  note: string
  locale: string
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

function mondayOf(d: Date): Date {
  return addDays(startOfDay(d), -((d.getDay() + 6) % 7))
}

export function toDateWire(d: Date): string {
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

function fromDateWire(s: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!m) return null
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
}

// Mirrors the calculator (runmid-api, PlanUseCase.newPlanStart): a plan
// starts this Monday when created on Monday or Tuesday, otherwise next
// Monday; a future date chosen here pushes it to the first Monday on or
// after that date.
export function planStartMonday(today: Date, chosen: Date | null): Date {
  let start = mondayOf(today)
  if ((today.getDay() + 6) % 7 > 1) start = addDays(start, 7)
  if (chosen && chosen > today) {
    let m = mondayOf(chosen)
    if (m < startOfDay(chosen)) m = addDays(m, 7)
    if (m > start) start = m
  }
  return start
}

export function PlanStartInput({
  value,
  onChange,
  nowLabel,
  pickLabel,
  pickHint,
  startsOnLabel,
  note,
  locale,
}: PlanStartInputProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const today = startOfDay(new Date())
  const picked = value && value !== PLAN_START_NOW ? fromDateWire(value) : null
  const start = planStartMonday(today, picked)
  const format = (d: Date) =>
    d.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' })

  const openPicker = () => {
    const input = inputRef.current
    if (!input) return
    try {
      input.showPicker()
    } catch {
      input.focus()
    }
  }

  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        role="radio"
        aria-checked={!picked}
        onClick={() => onChange(PLAN_START_NOW)}
        className={cn(
          'rounded-2xl px-4 py-3.5 w-full text-left transition-all duration-200 flex items-center gap-3',
          !picked
            ? 'bg-gradient-to-br from-[var(--ob-green)] to-[var(--ob-green-dark)] text-[var(--ob-bg)] shadow-[0_8px_18px_-6px_var(--ob-green-glow)]'
            : 'bg-white/[0.03] border-[1.5px] border-[var(--ob-chip-border)] text-[var(--ob-text)] hover:border-[var(--ob-chip-border-hover)] hover:bg-white/[0.06]',
        )}
      >
        <Clock size={18} className="flex-shrink-0" />
        <span className="flex-1 text-sm font-bold">{nowLabel}</span>
        {!picked && <Check size={16} strokeWidth={3} className="flex-shrink-0" />}
      </button>

      <div
        role="radio"
        aria-checked={Boolean(picked)}
        className={cn(
          'relative rounded-2xl px-4 py-3.5 w-full transition-all duration-200 flex items-center gap-3',
          picked
            ? 'bg-gradient-to-br from-[var(--ob-green)] to-[var(--ob-green-dark)] text-[var(--ob-bg)] shadow-[0_8px_18px_-6px_var(--ob-green-glow)]'
            : 'bg-white/[0.03] border-[1.5px] border-[var(--ob-chip-border)] text-[var(--ob-text)] hover:border-[var(--ob-chip-border-hover)] hover:bg-white/[0.06]',
        )}
      >
        <button type="button" onClick={openPicker} className="absolute inset-0 rounded-2xl" aria-label={pickLabel} />
        <CalendarDays size={18} className="flex-shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="block text-sm font-bold">{pickLabel}</span>
          <span className="block text-xs opacity-80">{picked ? format(picked) : pickHint}</span>
        </span>
        {picked && <Check size={16} strokeWidth={3} className="flex-shrink-0" />}
        <input
          ref={inputRef}
          type="date"
          tabIndex={-1}
          aria-hidden="true"
          min={toDateWire(today)}
          max={toDateWire(addDays(today, PLAN_START_MAX_DAYS))}
          value={picked ? toDateWire(picked) : ''}
          onChange={(e) => {
            if (e.target.value) onChange(e.target.value)
          }}
          className="absolute bottom-0 left-4 h-0 w-0 opacity-0 pointer-events-none [color-scheme:dark]"
        />
      </div>

      <div className="mt-2 rounded-2xl bg-white/[0.04] px-4 py-3">
        <p className="text-sm font-bold text-[var(--ob-text)]">
          {startsOnLabel.replace('{date}', format(start))}
        </p>
        <p className="mt-1 text-xs text-[var(--ob-muted)]">{note}</p>
      </div>
    </div>
  )
}
