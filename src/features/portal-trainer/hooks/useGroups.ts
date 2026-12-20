'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { groupsApi } from '../services/groupsApi'

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError && err.response?.data?.error) {
    return err.response.data.error
  }
  return fallback
}

export const groupsKeys = {
  groups: ['portal', 'trainer', 'groups'] as const,
  group: (id: string) => ['portal', 'trainer', 'groups', id] as const,
}

// useGroups backs the Dashboard grid (FR1.2, AC1.1.3). React Query keeps
// the previous successful `data` in place across a failed refetch, which
// is exactly AC1.1.5's "mantém o último valor conhecido, marcado como
// desatualizado": callers combine `isError` with `dataUpdatedAt` to show
// that staleness, and `refetch` powers the "Tentar novamente" button.
export function useGroups() {
  const { data, isLoading, isError, isFetching, error, dataUpdatedAt, refetch } = useQuery({
    queryKey: groupsKeys.groups,
    queryFn: groupsApi.listGroups,
  })

  return {
    groups: data ?? [],
    isLoading,
    isError,
    isRetrying: isFetching && isError,
    errorMessage: isError ? errorMessage(error, 'Erro ao carregar os grupos. Tente novamente.') : null,
    dataUpdatedAt,
    refetch,
  }
}

export function useGroupDetail(id: string | null) {
  const queryClient = useQueryClient()

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: groupsKeys.group(id ?? ''),
    queryFn: () => groupsApi.getGroupDetail(id as string),
    enabled: !!id,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: groupsKeys.group(id ?? '') })
    queryClient.invalidateQueries({ queryKey: groupsKeys.groups })
  }

  const updatePlanMutation = useMutation({
    mutationFn: (planoBase: string) => groupsApi.updatePlan(id as string, planoBase),
    onSuccess: invalidate,
  })

  const assignManualMutation = useMutation({
    mutationFn: (corredorId: string) => groupsApi.assignManual(id as string, corredorId),
    onSuccess: invalidate,
  })

  return {
    detail: data,
    isLoading,
    isError,
    errorMessage: isError ? errorMessage(error, 'Erro ao carregar o grupo. Tente novamente.') : null,
    refetch,
    updatePlan: updatePlanMutation.mutate,
    isUpdatingPlan: updatePlanMutation.isPending,
    updatePlanError: updatePlanMutation.isError
      ? errorMessage(updatePlanMutation.error, 'Erro ao salvar o plano-base. Tente novamente.')
      : null,
    assignManual: assignManualMutation.mutate,
    isAssigningManual: assignManualMutation.isPending,
    assignManualError: assignManualMutation.isError
      ? errorMessage(assignManualMutation.error, 'Erro ao atribuir o corredor. Tente novamente.')
      : null,
    assignManualSuccess: assignManualMutation.isSuccess,
    resetAssignManual: assignManualMutation.reset,
  }
}
