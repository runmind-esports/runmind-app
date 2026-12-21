'use client'

import { useQuery } from '@tanstack/react-query'
import { eventsApi } from '../services/eventsApi'

export const eventsKeys = {
  list: ['events'] as const,
}

export function useEvents() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: eventsKeys.list,
    queryFn: eventsApi.list,
  })

  return {
    events: data ?? [],
    isLoading,
    isError,
    isFetching,
    refetch,
  }
}
