'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { promoCodeAdminApi } from '../services/promoCodeAdminApi'
import type { CreatePromoCodeInput } from '../types/promo-code-admin.types'

export const promoCodeAdminKeys = {
  list: ['portal', 'promo-codes'] as const,
}

export function usePromoCodesAdmin() {
  const queryClient = useQueryClient()
  const [formError, setFormError] = useState<string | null>(null)

  const { data: promoCodes, isLoading } = useQuery({
    queryKey: promoCodeAdminKeys.list,
    queryFn: promoCodeAdminApi.list,
    retry: false,
  })

  const createMutation = useMutation({
    mutationFn: (input: CreatePromoCodeInput) => promoCodeAdminApi.create(input),
    onSuccess: () => {
      setFormError(null)
      queryClient.invalidateQueries({ queryKey: promoCodeAdminKeys.list })
    },
    onError: (err) => {
      if (err instanceof AxiosError && err.response?.data?.error) {
        setFormError(err.response.data.error)
      } else {
        setFormError('Erro ao criar o código. Tente novamente.')
      }
    },
  })

  const deactivateMutation = useMutation({
    mutationFn: ({ id, stripePromotionCodeId }: { id: string; stripePromotionCodeId: string }) =>
      promoCodeAdminApi.deactivate(id, stripePromotionCodeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: promoCodeAdminKeys.list })
    },
  })

  return {
    promoCodes: promoCodes ?? [],
    isLoading,

    create: createMutation.mutate,
    isCreating: createMutation.isPending,
    formError,
    clearFormError: () => setFormError(null),

    deactivate: deactivateMutation.mutate,
    deactivatingId: deactivateMutation.isPending
      ? deactivateMutation.variables?.id
      : undefined,
  }
}
