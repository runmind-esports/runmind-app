'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { triageApi } from '../services/triageApi'

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError && err.response?.data?.error) {
    return err.response.data.error
  }
  return fallback
}

export const triageKeys = {
  cases: ['portal', 'trainer', 'triage'] as const,
}

// useTriageCases backs the Triagem de Segurança screen (US1.4). FR4.2: no
// SLA, no polling — the trainer refreshes manually (React Query refetch
// on window focus/mount is enough).
export function useTriageCases() {
  const queryClient = useQueryClient()

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: triageKeys.cases,
    queryFn: triageApi.listCases,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: triageKeys.cases })

  const updateCaseMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: { status?: string; laudoUrl?: string } }) =>
      triageApi.updateCase(id, input),
    onSuccess: invalidate,
  })

  return {
    cases: data ?? [],
    isLoading,
    isError,
    errorMessage: isError ? errorMessage(error, 'Erro ao carregar os casos de triagem. Tente novamente.') : null,
    refetch,
    updateCase: updateCaseMutation.mutate,
    isUpdatingCase: updateCaseMutation.isPending,
    updateCaseError: updateCaseMutation.isError
      ? errorMessage(updateCaseMutation.error, 'Erro ao salvar o caso. Tente novamente.')
      : null,
  }
}
