// Types for the trainer's method calculator ("Calculadora do treinador").
// Mirror runmid-api-calc/docs/calculator-api.md and the Go DTOs in
// runmid-api-calc/internal/calculator (adapters/dto.go, adapters/handler.go,
// domain/params.go, domain/catalog.go) exactly; the Go code is the source
// of truth.

import type {
  CalculatorInput,
  Group,
  Profile,
  Week,
} from '@/shared/types/calculator.types'

export type {
  Group,
  WorkoutType,
  WeekType,
  PlanStatus,
  Pace,
  PaceRange,
  Paces,
  RecommendedPlan,
  RecommendedPlanType,
  Profile,
  Workout,
  Decision,
  Week,
  CalculatorInput,
} from '@/shared/types/calculator.types'

// ---------------------------------------------------------------------------
// Method params
// ---------------------------------------------------------------------------

export type HardWorkout = 'threshold' | 'short_intervals' | 'long_intervals'
export type CapDistance = '5' | '10' | '21' | '42'

export interface PerPhase {
  phase1: HardWorkout
  phase2: HardWorkout
}

export interface Choices {
  singleHardIntermediate: HardWorkout
  singleHardAdvanced: HardWorkout
  beginnerHard: HardWorkout
  firstOfTwo: HardWorkout
  secondOfTwo4: PerPhase
  secondOfTwo5: PerPhase
  release21And42: boolean
  deloadWhenStartingFromZero: boolean
  // "2/2" = 2 min running, 2 walking
  runWalkDefault: string
  // by workout order in the week
  runWalkPhase1: string[]
  runWalkPhase2: string[]
}

export type TextKey =
  | 'easy'
  | 'strides'
  | 'long_run'
  | 'threshold_blocks'
  | 'threshold_continuous'
  | 'short_intervals'
  | 'long_intervals'
  | 'run_walk'

// Weekly volume ceiling (min/week) per group and goal distance; the
// beginner has no 21/42 km cell.
export type VolumeCaps = Record<Group, Partial<Record<CapDistance, number>>>

export interface Params {
  // key -> value; percent stored as a fraction (0.7 = 70%)
  values: Record<string, number>
  volumeCaps: VolumeCaps
  choices: Choices
  // templates with {placeholders}
  texts: Record<string, string>
}

export type ParamUnit =
  | 'sec_per_km'
  | 'multiplier'
  | 'months'
  | 'km_per_week'
  | 'percent'
  | 'per_week'
  | 'min'
  | 'min_per_km'
  | 'scale_0_10'
  | 'days'
  | 'week'
  | 'reps'
  | 'count'

export type ParamStatus = 'defined' | 'pending' | 'proposal' | 'method'

export type SectionId =
  | 'classification'
  | 'paces'
  | 'week'
  | 'long_run'
  | 'workouts'
  | 'cycle'
  | 'adjustments'

export interface ParamSpec {
  key: string
  section: SectionId
  label: string
  unit: ParamUnit
  default: number
  min: number
  max: number
  integer: boolean
  source: string
  // domain.ParamSpec serializes its Status field as "situation"
  situation: ParamStatus
  // "P7"
  pendingQuestion?: string
}

export type ChoiceType = 'hard' | 'boolean' | 'run_walk_default' | 'run_walk_list'

export interface ChoiceOption {
  value: string
  label: string
}

export interface ChoiceSpec {
  // path inside choices, e.g. "secondOfTwo5.phase1"
  key: string
  label: string
  // domain.ChoiceSpec still serializes its description as "descricao"
  descricao: string
  pendingQuestion?: string
  type: ChoiceType
  options?: ChoiceOption[]
}

export interface Section {
  id: SectionId
  label: string
}

export interface TextSpec {
  key: TextKey
  label: string
  placeholders: string[]
}

export interface Rule {
  number: number
  situation: string
  decision: string
}

export interface PublishedVersion {
  version: number
  params: Params
  note: string
  author: string
  publishedAt?: string
  updatedAt: string
}

export interface Draft {
  params: Params
  updatedAt: string
  author: string
}

export interface MethodResponse {
  published: PublishedVersion
  draft: Draft | null
  specs: ParamSpec[]
  sections: Section[]
  texts: TextSpec[]
  choices: ChoiceSpec[]
  rules: Rule[]
  // spreadsheet values of 31/12
  default: Params
}

export interface SaveDraftResponse {
  draft: Draft
}

export interface PublishResponse {
  published: PublishedVersion
}

export interface VersionSummary {
  version: number
  note: string
  author: string
  publishedAt: string | null
  activePlans: number
}

export interface VersionsResponse {
  versions: VersionSummary[]
}

// ---------------------------------------------------------------------------
// Simulator / examples
// ---------------------------------------------------------------------------

export type GoalKm = 5 | 10 | 21 | 42

export interface SimulateRequest {
  input: CalculatorInput
  params?: Params
  compare: boolean
}

export interface SimulatedPlan {
  version?: number
  profile: Profile
  weeks: Week[]
}

export interface SimulateResponse {
  profile: Profile
  weeks: Week[]
  comparison?: SimulatedPlan
}

export interface Example {
  name: string
  input: CalculatorInput
  group: Group
  current: number[]
  proposed: number[]
  totalCurrent: number
  totalProposed: number
}

export interface ExamplesResponse {
  examples: Example[]
}

// ---------------------------------------------------------------------------
// Pending questions (P1–P15)
// ---------------------------------------------------------------------------

export interface PendingQuestion {
  code: string
  topic: string
  question: string
  provisionalRule: string
  relatedParams: string[]
  answer: string
  answeredAt: string | null
  answeredBy: string | null
}

export interface PendingQuestionsResponse {
  pendingQuestions: PendingQuestion[]
}

// Validation error body (400 VALIDATION_FAILED)
export interface ApiValidationError {
  error: string
  code: string
  fields?: Record<string, string>
}
