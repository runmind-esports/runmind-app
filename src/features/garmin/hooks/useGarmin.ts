'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { garminApi, GarminStatus, ExchangeGarminCodeParams } from '../services/garminApi'
import { buildGarminAuthUrl } from '../utils/oauth'
import { tokenStorage } from '@/shared/lib/apiClient'

export const garminKeys = {
  status: ['garmin', 'status'] as const,
}

export function useGarmin() {
  const queryClient = useQueryClient()

  const isAuthenticated = typeof window !== 'undefined' && !!tokenStorage.getAccessToken()

  const {
    data: status,
    isLoading: isLoadingStatus,
    error: statusError,
    refetch: refetchStatus,
  } = useQuery<GarminStatus>({
    queryKey: garminKeys.status,
    queryFn: garminApi.getStatus,
    staleTime: 1000 * 60 * 5,
    retry: false,
    enabled: isAuthenticated,
  })

  const exchangeCodeMutation = useMutation({
    mutationFn: garminApi.exchangeCode,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: garminKeys.status })
    },
  })

  const disconnectMutation = useMutation({
    mutationFn: garminApi.disconnect,
    onSuccess: () => {
      queryClient.setQueryData(garminKeys.status, { connected: false })
    },
  })

  // PKCE needs an async digest before the redirect fires, unlike Strava's
  // synchronous buildStravaAuthUrl.
  const connect = async () => {
    const redirectUri = `${window.location.origin}/auth/garmin/callback`
    const authUrl = await buildGarminAuthUrl(redirectUri)
    if (authUrl) {
      window.location.href = authUrl
    }
  }

  return {
    isConnected: status?.connected ?? false,
    garminUserId: status?.garminUserId,
    isLoadingStatus,
    statusError,
    refetchStatus,

    connect,
    exchangeCode: (params: ExchangeGarminCodeParams) => exchangeCodeMutation.mutateAsync(params),
    isExchangingCode: exchangeCodeMutation.isPending,
    exchangeError: exchangeCodeMutation.error,

    disconnect: disconnectMutation.mutate,
    isDisconnecting: disconnectMutation.isPending,
    disconnectError: disconnectMutation.error,
  }
}
