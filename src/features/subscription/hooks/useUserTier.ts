'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'
import { tokenStorage } from '@/shared/lib/apiClient'
import { subscriptionApi } from '../services/subscriptionApi'
import { UserTier, TierResponse } from '../types/subscription.types'

// Scoped by the access token itself (not username — two different accounts
// can share the same display username, e.g. two Strava logins both named
// after the athlete) so switching accounts in the same browser without
// going through the explicit logout() cache-clear can't serve a previous
// account's cached tier/"current plan" state as if it were the new one's.
function tierQueryKey() {
  return ['user-tier', tokenStorage.getAccessToken()] as const
}

export function useUserTier() {
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery<TierResponse>({
    queryKey: tierQueryKey(),
    queryFn: () => subscriptionApi.getUserTier(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: false,
  })

  const tier: UserTier = (data?.tier as UserTier) || 'free'
  const status = data?.status || null
  const interval = data?.interval || null
  const expiresAt = data?.expiresAt || null
  const customerId = data?.customerId || null

  const invalidateTier = () => {
    queryClient.invalidateQueries({ queryKey: tierQueryKey() })
  }

  return {
    tier,
    status,
    interval,
    expiresAt,
    customerId,
    isLoading,
    error,
    invalidateTier,
  }
}
