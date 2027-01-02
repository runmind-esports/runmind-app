// Core types of the trainer calculator shared by the trainer portal
// (features/portal-method) and the runner's plan (features/my-group).
// Mirror runmid-api-calc/docs/calculator-api.md and the Go DTOs in
// runmid-api-calc/internal/calculator/adapters/dto.go exactly; they are
// the source of truth.

export type Group = 'beginner' | 'intermediate' | 'advanced'

export type WorkoutType =
  | 'easy'
  | 'easy_strides'
  | 'long_run'
  | 'threshold'
  | 'short_intervals'
  | 'long_intervals'
  | 'run_walk'

// The Go constant for the deload week is serialized as "easy"
// (domain/week.go: WeekDeload WeekType = "easy"); the doc says "deload".
// Accept both so the UI does not break when either side is aligned.
export type WeekType =
  | 'progressive'
  | 'easy'
  | 'deload'
  | 'same_load'
  | 'final_taper'
  | 'final'
  | 'adjusted'
  | 'repeated'
  | 'suspended'

export type PlanStatus =
  | 'missing_data'
  | 'active'
  | 'suspended'
  | 'new_test'
  | 'send_to_trainer'
  | 'completed'

export interface Pace {
  secKm: number
  text: string
}

export interface PaceRange {
  fastSecKm: number
  slowSecKm: number
  text: string
}

export interface Paces {
  test: Pace
  easy: PaceRange
  threshold: Pace
  longIntervals: Pace
  // text "não usar" for beginner
  supramaximal: PaceRange
  // walked during the test: trains by effort
  byEffort: boolean
}

export type RecommendedPlanType = 'cycle_12_weeks' | 'first_10k_cycle' | 'own_distance_plan'

export interface RecommendedPlan {
  type: RecommendedPlanType
  cycleDistanceKm: number
  text: string
}

export interface Profile {
  group: Group
  groupLabel: string
  testGroup: Group
  historyGroup: Group
  index: number
  paces: Paces
  plan: RecommendedPlan
  startingFromZero: boolean
  runWalk: boolean
  maxSessions: number
  volumeCapMin: number
}

export interface Workout {
  order: number
  type: WorkoutType
  title: string
  minutes: number
  km: number
  howTo: string
  hard: boolean
}

export interface Decision {
  week: number
  rule: number
  situation: string
  text: string
  volumeMin: number
  hardAllowed: boolean
  openTriage: boolean
  needsNewTest: boolean
  seekCare: boolean
}

export interface Week {
  number: number
  // YYYY-MM-DD, monday; absent in simulate responses
  start?: string
  // sunday; absent in simulate responses
  end?: string
  cycle: number
  cycleWeek: number
  type: WeekType
  label: string
  volumeMin: number
  km: number
  sessions: number
  longRunMin: number
  hardWorkouts: number
  workouts: Workout[]
  // false in simulate responses
  current?: boolean
  decision?: Decision
}

// Runner data the calculator reads (domain.Input)
export interface CalculatorInput {
  test3kmSeconds: number
  walkedInTest: boolean
  volumeKmWeek: number
  monthsRunning: number
  availableDays: number
  longestRun30dMin?: number
  goalKm: number
  sex?: string
  age?: number
}
