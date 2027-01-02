// Helpers for the runner's individual plan screens.
import type { Group, PlanStatus, WorkoutType } from '../types/plan.types'

// "2027-01-04" → "04/01" (parsed as a local date so UTC never shifts it).
export function formatDayMonth(isoDate: string | undefined | null): string {
  if (!isoDate) return ''
  const m = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return m ? `${m[3]}/${m[2]}` : isoDate
}

export function formatKm(km: number): string {
  return (Math.round(km * 10) / 10).toLocaleString('pt-BR', { maximumFractionDigits: 1 })
}

export const GROUP_LABELS: Record<Group, string> = {
  beginner: 'Iniciante',
  intermediate: 'Intermediário',
  advanced: 'Avançado',
}

export const WORKOUT_TYPE_LABELS: Record<WorkoutType, string> = {
  easy: 'Leve',
  easy_strides: 'Leve com acelerações',
  long_run: 'Longão',
  threshold: 'Limiar',
  short_intervals: 'Tiros curtos',
  long_intervals: 'Tiros longos',
  run_walk: 'Corrida e caminhada',
}

export const PLAN_STATUS_LABELS: Record<PlanStatus, string> = {
  missing_data: 'Faltam dados',
  active: 'Ativo',
  suspended: 'Suspenso',
  new_test: 'Novo teste',
  send_to_trainer: 'Com o treinador',
  completed: 'Concluído',
}

// `missing` holds the short names (profile | test3km | goal |
// availableDays) or an input field name. Accept both for each piece of
// data the form can ask for.
const MISSING_ALIASES = {
  test3km: ['test3km', 'test3kmSeconds'],
  goal: ['goal', 'goalKm'],
  volume: ['volumeKmWeek'],
  months: ['monthsRunning'],
  days: ['availableDays'],
  walkedInTest: ['walkedInTest'],
  longestRun: ['longestRun30dMin'],
} as const satisfies Record<string, readonly string[]>

export type MissingField = keyof typeof MISSING_ALIASES

export function isMissing(missing: string[] | null | undefined, field: MissingField): boolean {
  if (!missing) return false
  return MISSING_ALIASES[field].some((alias) => missing.includes(alias))
}

const WEEKDAY_SHORT: Record<string, string> = {
  monday: 'Seg',
  tuesday: 'Ter',
  wednesday: 'Qua',
  thursday: 'Qui',
  friday: 'Sex',
  saturday: 'Sáb',
  sunday: 'Dom',
}

// "Ter, 05/01" for a workout's day and date; '' when the plan has no days.
export function formatWorkoutDay(day?: string, date?: string): string {
  const name = day ? WEEKDAY_SHORT[day] : undefined
  if (!name) return ''
  return date ? `${name}, ${formatDayMonth(date)}` : name
}
