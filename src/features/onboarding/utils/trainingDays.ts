// Weekdays as the backend takes them, Monday first.
export const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'] as const

export type Weekday = (typeof WEEKDAYS)[number]

// "Selecione pelo menos 3 dias para continuar" (same as the app).
export const MIN_AVAILABLE_DAYS = 3

// How many runs a week each "Quantos dias por semana" answer asks for.
export function runsPerWeek(days: unknown): number {
  switch (days) {
    case '2days':
      return 2
    case '4days':
      return 4
    case '5plus':
      return 5
    default:
      return 3
  }
}

export function sortWeekdays(days: string[]): Weekday[] {
  return WEEKDAYS.filter((d) => days.includes(d))
}

function combinations(items: number[], size: number, start = 0): number[][] {
  if (size === 0) return [[]]
  const out: number[][] = []
  for (let i = start; i <= items.length - size; i++) {
    for (const rest of combinations(items, size - 1, i + 1)) out.push([items[i], ...rest])
  }
  return out
}

// Bigger is better, compared position by position: largest smallest gap
// (the week wraps), a Saturday (else a Sunday) for the long run, fewest
// back-to-back days, smallest largest gap, then the latest days.
function score(days: number[]): number[] {
  const gaps = days.map((d, i) => {
    const g = (days[(i + 1) % days.length] - d + 7) % 7
    return g === 0 ? 7 : g
  })
  const weekend = days.includes(5) ? 2 : days.includes(6) ? 1 : 0
  return [
    Math.min(...gaps),
    weekend,
    -gaps.filter((g) => g === 1).length,
    -Math.max(...gaps),
    days.reduce((a, b) => a + b, 0),
  ]
}

function better(a: number[], b: number[]): boolean {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return a[i] > b[i]
  }
  return false
}

// Picks the training days inside the free days, spread over the week.
// Port of the app's TrainingDayPicker, so web and app choose the same days.
export function pickTrainingDays(available: string[], runs: number): Weekday[] {
  const free = sortWeekdays(available).map((d) => WEEKDAYS.indexOf(d))
  if (runs <= 0 || free.length === 0) return []
  if (free.length <= runs) return free.map((i) => WEEKDAYS[i])
  let best: number[] = []
  let bestScore: number[] | null = null
  for (const subset of combinations(free, runs)) {
    const s = score(subset)
    if (!bestScore || better(s, bestScore)) {
      best = subset
      bestScore = s
    }
  }
  return best.map((i) => WEEKDAYS[i])
}
