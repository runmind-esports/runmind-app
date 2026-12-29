'use client'

interface TextareaInputProps {
  label: string
  placeholder: string
  value: string
  onChange: (next: string) => void
  maxLength?: number
  rows?: number
}

export function TextareaInput({ label, placeholder, value, onChange, maxLength = 500, rows = 4 }: TextareaInputProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-sm font-semibold text-[var(--ob-text)]">{label}</label>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        className="w-full rounded-xl bg-white/[0.03] border-[1.5px] border-[var(--ob-chip-border)] px-4 py-3 text-[15px] text-[var(--ob-text)] placeholder:text-[var(--ob-muted-dim)] resize-none focus:outline-none focus:border-[var(--ob-green)] focus:shadow-[0_0_0_3px_var(--ob-green-soft)] transition-all"
      />
      <span className="text-xs text-[var(--ob-muted)] self-end">
        {value.length} / {maxLength}
      </span>
    </div>
  )
}
