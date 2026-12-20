import type { DiaTreino } from '../types/myGroup.types'
import { DOW, typeMeta } from '../utils/workoutType'

interface WeekPreviewProps {
  dias: DiaTreino[]
}

// Non-interactive 7-dot strip for the onboarding success screen's teaser
// card — always light-themed (literal hex), matching the rest of
// features/onboarding's success-screen styling rather than the app's
// dark/light theme tokens.
export function WeekPreview({ dias }: WeekPreviewProps) {
  return (
    <div className="flex gap-1.5">
      {dias.map((d, i) => (
        <div
          key={i}
          className="flex flex-1 flex-col items-center gap-1.5 rounded-lg border border-[rgba(20,22,46,0.09)] bg-white px-1 py-2"
        >
          <span className="text-[10px] font-bold tracking-wide text-[#6B7088]">{DOW[i]}</span>
          <span className="h-[9px] w-[9px] rounded-full" style={{ background: typeMeta(d.tipo).color }} />
        </div>
      ))}
    </div>
  )
}
