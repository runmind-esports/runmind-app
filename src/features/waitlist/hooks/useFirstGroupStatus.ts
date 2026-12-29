'use client'

import { useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { waitlistApi } from '../waitlistApi'

const FIRST_GROUP_FULL_KEY = ['waitlist', 'first-group-full'] as const

// Sign-ups have no end date: they stay open until the server says the last
// spot is taken. While loading, or if the status can't be read, the group
// counts as open -- the server still refuses the sign-up if it is full.
export function useFirstGroupStatus() {
  const queryClient = useQueryClient()
  const { data } = useQuery({
    queryKey: FIRST_GROUP_FULL_KEY,
    queryFn: waitlistApi.isFirstGroupFull,
    retry: false,
  })

  const markFull = useCallback(() => {
    queryClient.setQueryData(FIRST_GROUP_FULL_KEY, true)
  }, [queryClient])

  return { isFull: data ?? false, markFull }
}
