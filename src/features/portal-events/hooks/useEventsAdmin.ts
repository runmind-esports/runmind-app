'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AxiosError } from 'axios'
import { eventAdminApi } from '../services/eventAdminApi'
import type { EventFormInput } from '../types/event-admin.types'

export const eventAdminKeys = {
  list: ['portal', 'events'] as const,
}

export function useEventsAdmin() {
  const queryClient = useQueryClient()
  const [formError, setFormError] = useState<string | null>(null)

  const { data: events, isLoading } = useQuery({
    queryKey: eventAdminKeys.list,
    queryFn: eventAdminApi.list,
    retry: false,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: eventAdminKeys.list })

  const createMutation = useMutation({
    mutationFn: (input: EventFormInput) => eventAdminApi.create(input),
    onSuccess: () => {
      setFormError(null)
      invalidate()
    },
    onError: (err) => setFormError(extractError(err)),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: EventFormInput }) => eventAdminApi.update(id, input),
    onSuccess: () => {
      setFormError(null)
      invalidate()
    },
    onError: (err) => setFormError(extractError(err)),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => eventAdminApi.remove(id),
    onSuccess: () => invalidate(),
  })

  return {
    events: events ?? [],
    isLoading,

    create: createMutation.mutate,
    isCreating: createMutation.isPending,

    update: updateMutation.mutate,
    isUpdating: updateMutation.isPending,

    formError,
    clearFormError: () => setFormError(null),

    remove: deleteMutation.mutate,
    removingId: deleteMutation.isPending ? deleteMutation.variables : undefined,
  }
}

function extractError(err: unknown): string {
  if (err instanceof AxiosError && err.response?.data?.error) {
    return err.response.data.error
  }
  return 'Erro ao salvar o evento. Tente novamente.'
}
