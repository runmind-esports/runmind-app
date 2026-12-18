import { portalApiClient } from '@/shared/lib/apiClient'
import type { AthleteDetail, AthleteSummary, CoachingProfile, Rule, RuleInput } from '../types/coaching.types'

export const coachingApi = {
  async listProfiles(): Promise<CoachingProfile[]> {
    const { data } = await portalApiClient.get<{ profiles: CoachingProfile[] }>('/api/v1/trainer/profiles')
    return data.profiles
  },

  async createProfileRule(slug: string, input: RuleInput): Promise<Rule> {
    const { data } = await portalApiClient.post<Rule>(`/api/v1/trainer/profiles/${slug}/rules`, input)
    return data
  },

  async listAthletes(): Promise<AthleteSummary[]> {
    const { data } = await portalApiClient.get<{ athletes: AthleteSummary[] }>('/api/v1/trainer/athletes')
    return data.athletes
  },

  async getAthlete(userId: string): Promise<AthleteDetail> {
    const { data } = await portalApiClient.get<AthleteDetail>(`/api/v1/trainer/athletes/${userId}`)
    return data
  },

  async setAthleteProfile(userId: string, slug: string): Promise<void> {
    await portalApiClient.patch(`/api/v1/trainer/athletes/${userId}/profile`, { slug })
  },

  async createAthleteOverride(userId: string, input: RuleInput): Promise<Rule> {
    const { data } = await portalApiClient.post<Rule>(`/api/v1/trainer/athletes/${userId}/overrides`, input)
    return data
  },

  async updateRule(id: string, input: RuleInput): Promise<Rule> {
    const { data } = await portalApiClient.patch<Rule>(`/api/v1/trainer/rules/${id}`, input)
    return data
  },

  async confirmRule(id: string): Promise<Rule> {
    const { data } = await portalApiClient.post<Rule>(`/api/v1/trainer/rules/${id}/confirm`)
    return data
  },
}
