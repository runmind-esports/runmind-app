// Request type for POST /api/v1/training/profile
// Maps frontend onboarding values to backend fields per D-02
export interface SaveProfileRequest {
  fitnessLevel: string  // 'beginner' | 'intermediate' | 'advanced'
  weeklyKmCapacity: number
  longestRunKm?: number
  pace5kSeconds: number
  // FR2 — automatic classification (Portal do Treinador), run right after
  // onboarding saves: the corredor's literal 3km test result, in seconds.
  // 0 means they skipped the test (no result available yet).
  teste3kmSegundos?: number
  distanciaObjetivo?: string
  preferredDays: string[]
  longRunDay?: string
  injuriesHistory?: Record<string, unknown>
  goals: string[]
  runningExpMonths?: number
  stravaConnected?: boolean
  hasRacedBefore: boolean
  otherActivities?: Record<string, unknown>
  trainingPreference: string  // 'short_intense' | 'long_moderate' | 'any'
  includeStrengthTraining: boolean
  // How the corredor trains today. 'none' when they answered "Não" to the
  // running question (the trainingContext step is skipped then). Needs a
  // matching field on the backend profile before this ships.
  trainingContext?: 'solo' | 'assessoria' | 'personal_trainer' | 'club' | 'none'
  // Free-text name of the assessoria, only when trainingContext is 'assessoria'.
  assessoriaNome?: string
  // Record of the health notice on the 3km intro screen: when the person
  // ticked "Li o aviso e estou ciente..." and which version of the text
  // they saw. Needs matching backend fields before this ships.
  healthNoticeAcceptedAt?: string  // ISO 8601
  healthNoticeVersion?: string
}

// Response type from GET /api/v1/training/profile and POST /api/v1/training/profile
export interface RunnerProfileResponse {
  id: string
  userId: string
  fitnessLevel: string
  weeklyKmCapacity: number
  longestRunKm: number
  pace5kSeconds: number
  pace5kFormatted: string
  preferredDays: string[]
  longRunDay: string
  injuriesHistory: Record<string, unknown>
  goals: unknown[]
  runningExpMonths: number
  stravaConnected: boolean
  hasRacedBefore: boolean
  otherActivities: Record<string, unknown>
  trainingPreference: string
  includeStrengthTraining: boolean
  createdAt: string
  updatedAt: string
}

// Error response from API
export interface ApiErrorResponse {
  error: string
  code: string
}
