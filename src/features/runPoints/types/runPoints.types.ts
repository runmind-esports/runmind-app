export interface RunPointsStatus {
  currentPoints: number
  maxPoints: number
  periodType: string    // e.g. "daily"
  periodStart: string   // ISO date
  nextResetAt: string   // ISO date
  tier: string          // "free" | "pro" | "premium"
}
