'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { portalAccountsApi } from '../services/portalAccountsApi'
import type { CreatePortalAccountInput, UpdatePortalAccountInput } from '../types/portal-account.types'

export const portalAccountsKeys = {
  list: ['portal', 'users'] as const,
}

function errorMessage(err: unknown, fallback: string): string {
  if (err instanceof AxiosError && err.response?.data?.error) {
    return err.response.data.error
  }
  return fallback
}

export function usePortalAccountsAdmin() {
  const queryClient = useQueryClient()
  const [formError, setFormError] = useState<string | null>(null)

  const { data: accounts, isLoading } = useQuery({
    queryKey: portalAccountsKeys.list,
    queryFn: portalAccountsApi.list,
    retry: false,
  })

  const createMutation = useMutation({
    mutationFn: (input: CreatePortalAccountInput) => portalAccountsApi.create(input),
    onSuccess: () => {
      setFormError(null)
      queryClient.invalidateQueries({ queryKey: portalAccountsKeys.list })
    },
    onError: (err) => setFormError(errorMessage(err, 'Erro ao criar a conta. Tente novamente.')),
  })

  const updateMutation = useMutation({
    mutationFn: (input: UpdatePortalAccountInput) => portalAccountsApi.update(input),
    onSuccess: () => {
      setFormError(null)
      queryClient.invalidateQueries({ queryKey: portalAccountsKeys.list })
    },
    onError: (err) => setFormError(errorMessage(err, 'Erro ao atualizar a conta. Tente novamente.')),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => portalAccountsApi.remove(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: portalAccountsKeys.list })
    },
  })

  return {
    accounts: accounts ?? [],
    isLoading,

    create: createMutation.mutate,
    isCreating: createMutation.isPending,

    update: updateMutation.mutate,
    isUpdating: updateMutation.isPending,

    formError,
    clearFormError: () => setFormError(null),

    remove: deleteMutation.mutate,
    deletingId: deleteMutation.isPending ? deleteMutation.variables : undefined,
    deleteError: deleteMutation.isError ? errorMessage(deleteMutation.error, 'Erro ao excluir a conta.') : null,
  }
}
