export interface RuleExample {
  context?: string
  without?: string
  with?: string
}

export interface Rule {
  id: string
  title: string
  status: 'ok' | 'review'
  when: string
  what: string
  exceptions?: string
  example?: RuleExample
  meta?: string
}

export interface CoachingProfile {
  slug: string
  name: string
  description: string
  rules: Rule[]
}

export interface AthleteSummary {
  userId: string
  name: string
  email: string
  profileSlug?: string
  goal?: string
  overrideCount: number
}

export interface ProfileRef {
  slug: string
  name: string
  description: string
}

export interface AthleteDetail {
  userId: string
  name: string
  email: string
  goal?: string
  profile?: ProfileRef
  overrides: Rule[]
}

export interface RuleInput {
  title: string
  when: string
  what: string
  exceptions?: string
  example?: RuleExample
}

export interface ProfileInput {
  name: string
  description: string
}
