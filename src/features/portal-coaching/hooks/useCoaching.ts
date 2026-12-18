'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { coachingApi } from '../services/coachingApi'
import type { RuleInput } from '../types/coaching.types'

export const coachingKeys = {
  profiles: ['portal', 'coaching', 'profiles'] as const,
  athletes: ['portal', 'coaching', 'athletes'] as const,
  athlete: (userId: string) => ['portal', 'coaching', 'athletes', userId] as const,
}

export function useCoachingProfiles() {
  const queryClient = useQueryClient()

  const { data: profiles, isLoading } = useQuery({
    queryKey: coachingKeys.profiles,
    queryFn: coachingApi.listProfiles,
  })

  const createRuleMutation = useMutation({
    mutationFn: ({ slug, input }: { slug: string; input: RuleInput }) => coachingApi.createProfileRule(slug, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: coachingKeys.profiles }),
  })

  const updateRuleMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: RuleInput }) => coachingApi.updateRule(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: coachingKeys.profiles }),
  })

  const confirmRuleMutation = useMutation({
    mutationFn: (id: string) => coachingApi.confirmRule(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: coachingKeys.profiles }),
  })

  return {
    profiles: profiles ?? [],
    isLoading,
    createRule: createRuleMutation.mutate,
    isCreating: createRuleMutation.isPending,
    updateRule: updateRuleMutation.mutate,
    isUpdating: updateRuleMutation.isPending,
    confirmRule: confirmRuleMutation.mutate,
  }
}

export function useCoachingAthletes() {
  const { data: athletes, isLoading } = useQuery({
    queryKey: coachingKeys.athletes,
    queryFn: coachingApi.listAthletes,
  })

  return { athletes: athletes ?? [], isLoading }
}

export function useAthleteDetail(userId: string | null) {
  const queryClient = useQueryClient()

  const { data: athlete, isLoading } = useQuery({
    queryKey: coachingKeys.athlete(userId ?? ''),
    queryFn: () => coachingApi.getAthlete(userId as string),
    enabled: !!userId,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: coachingKeys.athlete(userId ?? '') })
    queryClient.invalidateQueries({ queryKey: coachingKeys.athletes })
  }

  const createOverrideMutation = useMutation({
    mutationFn: (input: RuleInput) => coachingApi.createAthleteOverride(userId as string, input),
    onSuccess: invalidate,
  })

  const updateRuleMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: RuleInput }) => coachingApi.updateRule(id, input),
    onSuccess: invalidate,
  })

  const confirmRuleMutation = useMutation({
    mutationFn: (id: string) => coachingApi.confirmRule(id),
    onSuccess: invalidate,
  })

  const setProfileMutation = useMutation({
    mutationFn: (slug: string) => coachingApi.setAthleteProfile(userId as string, slug),
    onSuccess: invalidate,
  })

  return {
    athlete,
    isLoading,
    createOverride: createOverrideMutation.mutate,
    isCreating: createOverrideMutation.isPending,
    updateRule: updateRuleMutation.mutate,
    confirmRule: confirmRuleMutation.mutate,
    setProfile: setProfileMutation.mutate,
  }
}
