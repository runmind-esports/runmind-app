'use client'

interface TimeInputProps {
  valueSeconds: number | null
  onChange: (totalSeconds: number) => void
  onSkip: () => void
  skipped: boolean
  skipLabel: string
  minutesLabel: string
  secondsLabel: string
}

export function TimeInput({
  valueSeconds,
  onChange,
  onSkip,
  skipped,
  skipLabel,
  minutesLabel,
  secondsLabel,
}: TimeInputProps) {
  const minutes = valueSeconds ? Math.floor(valueSeconds / 60) : null
  const seconds = valueSeconds ? valueSeconds % 60 : null

  const update = (nextMinutes: number | null, nextSeconds: number | null) => {
    const m = nextMinutes ?? 0
    const s = nextSeconds ?? 0
    onChange(m * 60 + s)
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        className={`flex gap-3 transition-opacity duration-200 ${skipped ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}
      >
        <div className="flex-1 flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#6B7088]">{minutesLabel}</label>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={90}
            value={minutes ?? ''}
            onChange={(e) => {
              const v = e.target.value === '' ? null : Math.max(0, Math.min(90, Number(e.target.value)))
              update(v, seconds)
            }}
            placeholder="00"
            className="w-full rounded-xl bg-[#F5F6F7] border-[1.5px] border-[rgba(20,22,46,0.09)] px-4 py-3 text-[22px] font-bold text-center text-[#14162E] placeholder:text-[#A8ADBE] focus:outline-none focus:border-[#00DB4D] focus:bg-white focus:shadow-[0_0_0_3px_rgba(0,219,77,0.15)] transition-all"
          />
        </div>
        <div className="flex-1 flex flex-col gap-1.5">
          <label className="text-xs font-semibold text-[#6B7088]">{secondsLabel}</label>
          <input
            type="number"
            inputMode="numeric"
            min={0}
            max={59}
            value={seconds ?? ''}
            onChange={(e) => {
              const v = e.target.value === '' ? null : Math.max(0, Math.min(59, Number(e.target.value)))
              update(minutes, v)
            }}
            placeholder="00"
            className="w-full rounded-xl bg-[#F5F6F7] border-[1.5px] border-[rgba(20,22,46,0.09)] px-4 py-3 text-[22px] font-bold text-center text-[#14162E] placeholder:text-[#A8ADBE] focus:outline-none focus:border-[#00DB4D] focus:bg-white focus:shadow-[0_0_0_3px_rgba(0,219,77,0.15)] transition-all"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onSkip}
        className={`self-start text-sm font-semibold underline underline-offset-2 transition-colors ${
          skipped ? 'text-[#00DB4D]' : 'text-[#6B7088] hover:text-[#14162E]'
        }`}
      >
        {skipLabel}
      </button>
    </div>
  )
}
