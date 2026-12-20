'use client'

import { useQuery } from '@tanstack/react-query'
import { myGroupApi } from '../services/myGroupApi'

export const myGroupKeys = {
  myGroup: ['myGroup'] as const,
}

export function useMyGroup() {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: myGroupKeys.myGroup,
    queryFn: myGroupApi.getMyGroup,
  })

  return {
    myGroup: data ?? null,
    isLoading,
    isError,
    isFetching,
    refetch,
  }
}
