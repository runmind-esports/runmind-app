'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { OAuthCallbackScreen } from '@/features/auth/components/OAuthCallbackScreen'
import { garminApi } from '@/features/garmin/services/garminApi'
import { validateOAuthState, consumeCodeVerifier, clearOAuthState } from '@/features/garmin/utils/oauth'
import { authApi } from '@/features/auth/services/authApi'
import { tokenStorage, runmidApiClient } from '@/shared/lib/apiClient'

function GarminCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing')
  const [errorMessage, setErrorMessage] = useState<string>('')

  useEffect(() => {
    const processCallback = async () => {
      const code = searchParams.get('code')
      const state = searchParams.get('state')
      const error = searchParams.get('error')

      if (error) {
        setStatus('error')
        setErrorMessage(
          error === 'access_denied'
            ? 'Voce cancelou a autorizacao do Garmin.'
            : `Erro do Garmin: ${error}`
        )
        clearOAuthState()
        return
      }

      if (!code) {
        setStatus('error')
        setErrorMessage('Codigo de autorizacao nao encontrado.')
        clearOAuthState()
        return
      }

      if (!validateOAuthState(state)) {
        setStatus('error')
        setErrorMessage('Estado de autorizacao invalido. Tente novamente.')
        clearOAuthState()
        return
      }

      const codeVerifier = consumeCodeVerifier()
      if (!codeVerifier) {
        setStatus('error')
        setErrorMessage('Verificador PKCE nao encontrado. Tente novamente.')
        clearOAuthState()
        return
      }

      const redirectUri = `${window.location.origin}/auth/garmin/callback`
      const isLoggedIn = authApi.isAuthenticated()

      try {
        if (isLoggedIn) {
          const tokenResponse = await garminApi.exchangeCode({ code, codeVerifier, redirectUri })
          if (tokenResponse.accessToken && tokenResponse.refreshToken) {
            tokenStorage.setTokens(
              tokenResponse.accessToken,
              tokenResponse.refreshToken,
              authApi.getUsername() || undefined
            )
          }
          clearOAuthState()
          setStatus('success')
          setTimeout(() => {
            router.push('/settings?garmin=connected')
          }, 1500)
        } else {
          const { accessToken, refreshToken, user } = await garminApi.login({ code, codeVerifier, redirectUri })
          tokenStorage.setTokens(accessToken, refreshToken, user.username)
          clearOAuthState()
          setStatus('success')

          try {
            await runmidApiClient.get('/api/v1/training/profile')
            router.replace('/chat')
          } catch {
            router.replace('/onboarding')
          }
        }
      } catch (err: unknown) {
        console.error('Garmin callback error:', err)
        setStatus('error')
        const error = err as { response?: { data?: { message?: string } } }
        setErrorMessage(
          error?.response?.data?.message ||
          (isLoggedIn
            ? 'Falha ao conectar com o Garmin. Tente novamente.'
            : 'Falha ao entrar com o Garmin. Tente novamente.')
        )
        clearOAuthState()
      }
    }

    processCallback()
  }, [searchParams, router])

  return (
    <OAuthCallbackScreen
      status={status}
      provider="Garmin"
      errorMessage={errorMessage}
      errorActionLabel="Voltar para configurações"
      onErrorAction={() => router.push('/settings')}
    />
  )
}

function LoadingFallback() {
  return <OAuthCallbackScreen status="processing" provider="Garmin" />
}

export default function GarminCallbackPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <GarminCallbackContent />
    </Suspense>
  )
}
