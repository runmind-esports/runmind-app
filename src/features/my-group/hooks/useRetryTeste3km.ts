'use client'

import { useCallback, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { onboardingApi } from '@/features/onboarding/services/onboardingApi'
import { distanciaFromGoal } from '@/features/onboarding/utils/goalToDistancia'
import type { SaveProfileRequest } from '@/features/onboarding/types/onboarding.types'
import { myGroupKeys } from './useMyGroup'

// Lets someone who skipped the 3km test during onboarding complete it
// later from "Meu plano" without retyping the other 8 onboarding
// questions: fetch their already-saved profile, carry every field over
// unchanged, and only add the 3km result (+ the distância it implies for
// classification) before resubmitting through the same SaveProfile
// endpoint onboarding itself uses.
export function useRetryTeste3km() {
  const queryClient = useQueryClient()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = useCallback(
    async (teste3kmSegundos: number): Promise<boolean> => {
      setIsSubmitting(true)
      setError(null)
      try {
        const profile = await onboardingApi.getProfile()
        const goals = Array.isArray(profile.goals) ? (profile.goals as string[]) : []

        const request: SaveProfileRequest = {
          fitnessLevel: profile.fitnessLevel,
          weeklyKmCapacity: profile.weeklyKmCapacity,
          longestRunKm: profile.longestRunKm,
          pace5kSeconds: profile.pace5kSeconds,
          teste3kmSegundos,
          distanciaObjetivo: distanciaFromGoal(goals[0]),
          preferredDays: profile.preferredDays,
          longRunDay: profile.longRunDay,
          injuriesHistory: profile.injuriesHistory,
          goals,
          runningExpMonths: profile.runningExpMonths,
          stravaConnected: profile.stravaConnected,
          hasRacedBefore: profile.hasRacedBefore,
          otherActivities: profile.otherActivities,
          trainingPreference: profile.trainingPreference,
          includeStrengthTraining: profile.includeStrengthTraining,
        }

        await onboardingApi.saveProfile(request)
        await queryClient.invalidateQueries({ queryKey: myGroupKeys.myGroup })
        return true
      } catch (err) {
        console.error('Error submitting 3km retest:', err)
        setError('Erro ao enviar seu teste. Tente novamente.')
        return false
      } finally {
        setIsSubmitting(false)
      }
    },
    [queryClient]
  )

  return { submit, isSubmitting, error }
}
