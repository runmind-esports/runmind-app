'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { OAuthCallbackScreen } from '@/features/auth/components/OAuthCallbackScreen'
import { authApi } from '@/features/auth/services/authApi'
import { googleHealthApi } from '@/features/google-health/services/googleHealthApi'
import { WHATSAPP_PENDING_UNLINK_KEY } from '@/features/whatsapp-device'
import { ACCOUNT_DELETE_PENDING_KEY } from '@/features/account'

function GoogleCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing')
  const [errorMessage, setErrorMessage] = useState<string>('')

  useEffect(() => {
    const processCallback = async () => {
      const error = searchParams.get('error')

      if (error) {
        setStatus('error')
        setErrorMessage(
          error === 'access_denied'
            ? 'Voce cancelou a autorizacao do Google.'
            : `Erro do Google: ${error}`
        )
        return
      }

      // Login flow: backend redirects with tokens in URL
      const accessToken = searchParams.get('accessToken')
      const refreshToken = searchParams.get('refreshToken')
      const username = searchParams.get('username')

      if (accessToken && refreshToken) {
        authApi.processGoogleCallback({
          accessToken,
          refreshToken,
          userId: searchParams.get('userId') || '',
          username: username || '',
        })

        // WhatsApp device unlink re-auth retry: this login was triggered
        // by the "Continuar com Google" button in UnlinkConfirmModal
        // after a REAUTH_REQUIRED response, not a normal login. Route to
        // Settings instead of the normal onboarding/chat destination and
        // let WhatsAppDeviceCard auto-retry the unlink call with the
        // freshly-minted login JWT. See
        // .planning/fixes/whatsapp-unlink-reauth-redesign.md. This branch
        // is additive -- the normal login redirect below is unchanged.
        if (sessionStorage.getItem(WHATSAPP_PENDING_UNLINK_KEY) === '1') {
          sessionStorage.removeItem(WHATSAPP_PENDING_UNLINK_KEY)
          router.replace('/settings?retry_unlink=1')
          return
        }

        // Account-deletion re-auth retry: same pattern as the WhatsApp
        // unlink branch above, triggered by DeleteAccountModal's
        // "Continuar com Google" button after a REAUTH_REQUIRED response.
        if (sessionStorage.getItem(ACCOUNT_DELETE_PENDING_KEY) === '1') {
          sessionStorage.removeItem(ACCOUNT_DELETE_PENDING_KEY)
          router.replace('/settings?retry_delete_account=1')
          return
        }

        // Check if user has completed onboarding
        try {
          const { runmidApiClient } = await import('@/shared/lib/apiClient')
          await runmidApiClient.get('/api/v1/training/profile')
          router.replace('/chat')
        } catch {
          // Profile not found — first time user, go to onboarding
          router.replace('/onboarding')
        }
        return
      }

      // Health connection flow: code + state from Google OAuth
      const code = searchParams.get('code')
      const state = searchParams.get('state')

      if (code && state) {
        try {
          await googleHealthApi.exchangeCode(code, state)
          setStatus('success')
          setTimeout(() => {
            router.push('/settings?google=connected')
          }, 1500)
        } catch (err: unknown) {
          console.error('Google Health exchange error:', err)
          setStatus('error')
          const apiErr = err as { response?: { status?: number; data?: { message?: string } } }
          if (apiErr?.response?.status === 401) {
            setErrorMessage('Voce precisa estar logado para conectar o Google Health.')
          } else if (apiErr?.response?.data?.message) {
            setErrorMessage(apiErr.response.data.message)
          } else {
            setErrorMessage('Falha ao conectar com o Google. Tente novamente.')
          }
        }
        return
      }

      // No valid params
      setStatus('error')
      setErrorMessage('Dados de autenticacao incompletos.')
    }

    processCallback()
  }, [searchParams, router])

  return (
    <OAuthCallbackScreen
      status={status}
      provider="Google"
      successTitle="Conectado!"
      errorMessage={errorMessage}
      errorActionLabel="Tentar novamente"
      onErrorAction={() => router.push('/login')}
    />
  )
}

function LoadingFallback() {
  return <OAuthCallbackScreen status="processing" provider="Google" />
}

export default function GoogleCallbackPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <GoogleCallbackContent />
    </Suspense>
  )
}
