'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { planoApi } from '../services/planoApi'
import { myGroupKeys } from './useMyGroup'
import type { CheckinRequest, PlanoDadosRequest } from '../types/plano.types'

export const planoKeys = {
  plano: ['plano'] as const,
}

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError && typeof err.response?.data?.error === 'string') {
    return err.response.data.error
  }
  return fallback
}

function fieldErrors(err: unknown): Record<string, string> | null {
  if (err instanceof AxiosError && err.response?.status === 400 && err.response.data?.fields) {
    return err.response.data.fields as Record<string, string>
  }
  return null
}

export function usePlano() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: planoKeys.plano,
    queryFn: planoApi.getPlano,
    retry: false,
  })

  return {
    plano: data ?? null,
    isLoading,
    isError,
    isFetching,
    refetch,
  }
}

export function useUpdatePlanoDados() {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (dados: PlanoDadosRequest) => planoApi.updateDados(dados),
    onSuccess: (plano) => {
      queryClient.setQueryData(planoKeys.plano, plano)
      // Changing the 3 km test can also reclassify the group.
      queryClient.invalidateQueries({ queryKey: myGroupKeys.myGroup })
    },
  })

  return {
    updateDados: mutation.mutateAsync,
    isSaving: mutation.isPending,
    fieldErrors: mutation.isError ? fieldErrors(mutation.error) : null,
    error: mutation.isError ? errorMessage(mutation.error, 'Erro ao salvar seus dados. Tente novamente.') : null,
  }
}

export function useCheckin() {
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (request: CheckinRequest) => planoApi.checkin(request),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: planoKeys.plano }),
  })

  return {
    enviar: mutation.mutateAsync,
    resultado: mutation.data ?? null,
    isSending: mutation.isPending,
    fieldErrors: mutation.isError ? fieldErrors(mutation.error) : null,
    error: mutation.isError ? errorMessage(mutation.error, 'Erro ao enviar o check-in. Tente novamente.') : null,
    reset: mutation.reset,
  }
}
