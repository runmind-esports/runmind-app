// Runner-facing individual plan (GET /api/v1/runner/plan and friends).
// Mirrors runmid-api-calc/docs/calculator-api.md and the Go DTOs in
// runmid-api-calc/internal/calculator/adapters/dto.go (source of truth).
import type { Group, Paces, PlanStatus, Profile, Week } from '@/shared/types/calculator.types'

export type {
  Decision,
  Group,
  Pace,
  PaceRange,
  Paces,
  PlanStatus,
  Profile,
  Week,
  Workout,
  WorkoutType,
} from '@/shared/types/calculator.types'

// Known `missing` values; the API may also send an input field name
// (e.g. "test3kmSeconds", "goalKm").
export type MissingKey = 'profile' | 'test3km' | 'goal' | 'availableDays'

export interface CheckinView {
  week: number
  pending: boolean
  // YYYY-MM-DD
  deadline: string
}

export interface PlanResponse {
  status: PlanStatus
  missing: string[]
  methodVersion?: number
  // YYYY-MM-DD, omitted before the plan exists
  start?: string
  // 0 before the start; > totalWeeks after the end
  currentWeek: number
  totalWeeks: number
  // Absent while status is missing_data (no profile can be computed yet)
  profile?: Profile
  weeks: Week[]
  checkin: CheckinView | null
  // text for the runner when status != active
  message?: string
}

// PUT /api/v1/runner/plan/data — every field optional; only what is sent
// gets updated.
export interface PlanDataRequest {
  // 7 to 60 min
  test3kmSeconds?: number
  walkedInTest?: boolean
  // null = "não sei"
  longestRun30dMin?: number | null
  volumeKmWeek?: number
  monthsRunning?: number
  goalKm?: 5 | 10 | 21 | 42
}

// POST /api/v1/runner/plan/checkin
export interface CheckinRequest {
  week?: number
  painMax: number
  painChangedOrPersisted: boolean
  effortAbove: boolean
  alarmSign: boolean
  workoutsDone?: number
  // up to 500 chars
  comment?: string
}

export interface CheckinResponse {
  week: number
  recorded: boolean
  triageOpened: boolean
  message: string
}

// GET /api/v1/runner/plan/paces?test3km=16:30
export interface PacesResponse {
  index: number
  groupByPace: Group
  paces: Paces
}

// 400 body: `fields` maps an input path to a pt-BR message
export interface ApiErrorResponse {
  error: string
  code: string
  fields?: Record<string, string>
}

