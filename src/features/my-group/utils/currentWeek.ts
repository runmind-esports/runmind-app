import type { DiaTreino, SemanaTreino } from '../types/myGroup.types'

export function todayISODate(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// The plan carries every week, but the corredor should only ever see the
// one they're currently in — never the full multi-week plan at once. If
// today falls between plan weeks (e.g. the plan hasn't caught up yet),
// this falls forward to the next upcoming week, and finally to the last
// week if the whole plan is already in the past.
export function findCurrentWeek(semanas: SemanaTreino[]): SemanaTreino | undefined {
  const ordered = [...semanas].sort((a, b) => a.numero - b.numero)
  const today = todayISODate()
  for (const semana of ordered) {
    const lastDated = [...semana.dias].reverse().find((d) => d.data)
    if (lastDated?.data && lastDated.data >= today) return semana
  }
  return ordered[ordered.length - 1]
}

export function findTodayDayIndex(dias: DiaTreino[]): number {
  const today = todayISODate()
  const idx = dias.findIndex((d) => d.data === today)
  return idx >= 0 ? idx : -1
}
