'use client'

import { useState, useCallback } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import { authApi } from '../services/authApi'
import { buildStravaAuthUrl } from '@/features/strava/utils/oauth'
import { buildGarminAuthUrl } from '@/features/garmin/utils/oauth'
import type { UserProfile } from '../types/auth.types'

export const authKeys = {
  profile: ['auth', 'profile'] as const,
}

export function useAuth() {
  const queryClient = useQueryClient()
  const router = useRouter()
  const [isConnectingGoogle, setIsConnectingGoogle] = useState(false)
  const [isConnectingStrava, setIsConnectingStrava] = useState(false)
  const [isConnectingGarmin, setIsConnectingGarmin] = useState(false)
  const [socialLoginError, setSocialLoginError] = useState<string | null>(null)

  const tokenValid = authApi.isAuthenticated()

  const {
    data: profile,
    isLoading,
  } = useQuery({
    queryKey: authKeys.profile,
    queryFn: authApi.getProfile,
    enabled: tokenValid,
    retry: false,
    staleTime: 1000 * 60 * 5,
  })

  const loginWithGoogle = useCallback(async () => {
    try {
      setIsConnectingGoogle(true)
      setSocialLoginError(null)
      const { url } = await authApi.getGoogleAuthUrl()
      window.location.href = url
    } catch (err) {
      console.error('Error getting Google auth URL:', err)
      setSocialLoginError('Erro ao conectar com Google. Tente novamente.')
      setIsConnectingGoogle(false)
    }
  }, [])

  const loginWithStrava = useCallback(() => {
    setIsConnectingStrava(true)
    setSocialLoginError(null)
    const url = buildStravaAuthUrl()
    window.location.href = url
  }, [])

  // Async unlike loginWithStrava — PKCE's code_challenge needs a SHA256
  // digest (Web Crypto) before the redirect can fire.
  const loginWithGarmin = useCallback(async () => {
    try {
      setIsConnectingGarmin(true)
      setSocialLoginError(null)
      const redirectUri = `${window.location.origin}/auth/garmin/callback`
      const url = await buildGarminAuthUrl(redirectUri)
      window.location.href = url
    } catch (err) {
      console.error('Error building Garmin auth URL:', err)
      setSocialLoginError('Erro ao conectar com Garmin. Tente novamente.')
      setIsConnectingGarmin(false)
    }
  }, [])

  const logout = () => {
    authApi.logout()
    queryClient.setQueryData(authKeys.profile, null)
    queryClient.clear()
    router.push('/login')
  }

  return {
    profile: profile as UserProfile | null,
    username: authApi.getUsername(),
    isAuthenticated: tokenValid,
    isLoading,
    loginWithGoogle,
    isConnectingGoogle,

    loginWithStrava,
    isConnectingStrava,

    loginWithGarmin,
    isConnectingGarmin,

    socialLoginError,

    logout,
  }
}
