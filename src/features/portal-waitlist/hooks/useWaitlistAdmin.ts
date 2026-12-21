'use client'

import { useQuery } from '@tanstack/react-query'
import { waitlistAdminApi } from '../services/waitlistAdminApi'

export const waitlistAdminKeys = {
  list: ['portal', 'waitlist'] as const,
}

export function useWaitlistAdmin() {
  const { data: entries, isLoading } = useQuery({
    queryKey: waitlistAdminKeys.list,
    queryFn: waitlistAdminApi.list,
    retry: false,
  })

  return {
    entries: entries ?? [],
    isLoading,
  }
}
