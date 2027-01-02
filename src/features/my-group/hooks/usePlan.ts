'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { planApi } from '../services/planApi'
import { myGroupKeys } from './useMyGroup'
import type { ApiErrorResponse, CheckinRequest, PlanDataRequest } from '../types/plan.types'

export const planKeys = {
  plan: ['runner-plan'] as const,
}

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError) {
    const data = err.response?.data as Partial<ApiErrorResponse> | undefined
    if (typeof data?.error === 'string') return data.error
  }
  return fallback
}

function fieldErrors(err: unknown): Record<string, string> | null {
  if (err instanceof AxiosError && err.response?.status === 400) {
    const data = err.response.data as Partial<ApiErrorResponse> | undefined
    if (data?.fields) return data.fields
  }
  return null
}

export function usePlan() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: planKeys.plan,
    queryFn: planApi.getPlan,
    retry: false,
  })

  return {
    plan: data ?? null,
    isLoading,
    isError,
    isFetching,
    refetch,
  }
}

export function useUpdatePlanData() {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (request: PlanDataRequest) => planApi.updateData(request),
    onSuccess: (plan) => {
      queryClient.setQueryData(planKeys.plan, plan)
      // Changing the 3 km test can also reclassify the group.
      queryClient.invalidateQueries({ queryKey: myGroupKeys.myGroup })
    },
  })

  return {
    updateData: mutation.mutateAsync,
    isSaving: mutation.isPending,
    fieldErrors: mutation.isError ? fieldErrors(mutation.error) : null,
    error: mutation.isError ? errorMessage(mutation.error, 'Erro ao salvar seus dados. Tente novamente.') : null,
  }
}

export function useCheckin() {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (request: CheckinRequest) => planApi.checkin(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planKeys.plan }),
  })

  return {
    submit: mutation.mutateAsync,
    result: mutation.data ?? null,
    isSending: mutation.isPending,
    fieldErrors: mutation.isError ? fieldErrors(mutation.error) : null,
    error: mutation.isError ? errorMessage(mutation.error, 'Erro ao enviar o check-in. Tente novamente.') : null,
    reset: mutation.reset,
  }
}
