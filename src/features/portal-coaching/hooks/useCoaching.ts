'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { coachingApi } from '../services/coachingApi'
import type { ProfileInput, RuleInput } from '../types/coaching.types'

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError && err.response?.data?.error) {
    return err.response.data.error
  }
  return fallback
}

export const coachingKeys = {
  profiles: ['portal', 'coaching', 'profiles'] as const,
  athletes: ['portal', 'coaching', 'athletes'] as const,
  athlete: (userId: string) => ['portal', 'coaching', 'athletes', userId] as const,
}

export function useCoachingProfiles() {
  const queryClient = useQueryClient()
  const [profileFormError, setProfileFormError] = useState<string | null>(null)

  const { data: profiles, isLoading } = useQuery({
    queryKey: coachingKeys.profiles,
    queryFn: coachingApi.listProfiles,
  })

  const invalidateProfiles = () => queryClient.invalidateQueries({ queryKey: coachingKeys.profiles })

  const createRuleMutation = useMutation({
    mutationFn: ({ slug, input }: { slug: string; input: RuleInput }) => coachingApi.createProfileRule(slug, input),
    onSuccess: invalidateProfiles,
  })

  const updateRuleMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: RuleInput }) => coachingApi.updateRule(id, input),
    onSuccess: invalidateProfiles,
  })

  const deleteRuleMutation = useMutation({
    mutationFn: (id: string) => coachingApi.deleteRule(id),
    onSuccess: invalidateProfiles,
  })

  const confirmRuleMutation = useMutation({
    mutationFn: (id: string) => coachingApi.confirmRule(id),
    onSuccess: invalidateProfiles,
  })

  const createProfileMutation = useMutation({
    mutationFn: ({ slug, input }: { slug: string; input: ProfileInput }) => coachingApi.createProfile(slug, input),
    onSuccess: () => {
      setProfileFormError(null)
      invalidateProfiles()
    },
    onError: (err) => setProfileFormError(errorMessage(err, 'Erro ao criar o perfil. Tente novamente.')),
  })

  const updateProfileMutation = useMutation({
    mutationFn: ({ slug, input }: { slug: string; input: ProfileInput }) => coachingApi.updateProfile(slug, input),
    onSuccess: () => {
      setProfileFormError(null)
      invalidateProfiles()
    },
    onError: (err) => setProfileFormError(errorMessage(err, 'Erro ao atualizar o perfil. Tente novamente.')),
  })

  const deleteProfileMutation = useMutation({
    mutationFn: (slug: string) => coachingApi.deleteProfile(slug),
    onSuccess: invalidateProfiles,
  })

  const reassignAndDeleteProfileMutation = useMutation({
    mutationFn: async ({ slug, athleteIds, targetSlug }: { slug: string; athleteIds: string[]; targetSlug: string }) => {
      for (const userId of athleteIds) {
        await coachingApi.setAthleteProfile(userId, targetSlug)
      }
      await coachingApi.deleteProfile(slug)
    },
    onSuccess: () => {
      invalidateProfiles()
      queryClient.invalidateQueries({ queryKey: coachingKeys.athletes })
    },
  })

  return {
    profiles: profiles ?? [],
    isLoading,
    createRule: createRuleMutation.mutate,
    isCreating: createRuleMutation.isPending,
    updateRule: updateRuleMutation.mutate,
    isUpdating: updateRuleMutation.isPending,
    deleteRule: deleteRuleMutation.mutate,
    isDeletingRule: deleteRuleMutation.isPending,
    confirmRule: confirmRuleMutation.mutate,

    createProfile: createProfileMutation.mutate,
    isCreatingProfile: createProfileMutation.isPending,
    updateProfile: updateProfileMutation.mutate,
    isUpdatingProfile: updateProfileMutation.isPending,
    profileFormError,
    clearProfileFormError: () => setProfileFormError(null),
    deleteProfile: deleteProfileMutation.mutate,
    isDeletingProfile: deleteProfileMutation.isPending,
    deleteProfileError: deleteProfileMutation.isError
      ? errorMessage(deleteProfileMutation.error, 'Erro ao excluir o perfil.')
      : null,

    reassignAndDeleteProfile: reassignAndDeleteProfileMutation.mutate,
    isReassigningAndDeleting: reassignAndDeleteProfileMutation.isPending,
    reassignAndDeleteError: reassignAndDeleteProfileMutation.isError
      ? errorMessage(reassignAndDeleteProfileMutation.error, 'Erro ao reatribuir os atletas e excluir o perfil.')
      : null,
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

  const deleteRuleMutation = useMutation({
    mutationFn: (id: string) => coachingApi.deleteRule(id),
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
    deleteRule: deleteRuleMutation.mutate,
    isDeletingRule: deleteRuleMutation.isPending,
    confirmRule: confirmRuleMutation.mutate,
    setProfile: setProfileMutation.mutate,
  }
}
