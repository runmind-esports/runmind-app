'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { OAuthCallbackScreen } from '@/features/auth/components/OAuthCallbackScreen'
import { stravaApi } from '@/features/strava/services/stravaApi'
import { validateOAuthState, clearOAuthState } from '@/features/strava/utils/oauth'
import { authApi } from '@/features/auth/services/authApi'
import { tokenStorage, runmidApiClient } from '@/shared/lib/apiClient'
import { accessApi, WAITLIST_ACCESS_PATH } from '@/features/waitlist-access'
import { WHATSAPP_PENDING_UNLINK_KEY } from '@/features/whatsapp-device'
import { ACCOUNT_DELETE_PENDING_KEY } from '@/features/account'

function StravaCallbackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'processing' | 'success' | 'error'>('processing')
  const [errorMessage, setErrorMessage] = useState<string>('')

  useEffect(() => {
    const processCallback = async () => {
      const code = searchParams.get('code')
      const state = searchParams.get('state')
      const error = searchParams.get('error')

      // Handle user denial
      if (error) {
        setStatus('error')
        setErrorMessage(
          error === 'access_denied'
            ? 'Voce cancelou a autorizacao do Strava.'
            : `Erro do Strava: ${error}`
        )
        clearOAuthState()
        return
      }

      // Validate required params
      if (!code) {
        setStatus('error')
        setErrorMessage('Codigo de autorizacao nao encontrado.')
        clearOAuthState()
        return
      }

      // Validate state to prevent CSRF
      if (!validateOAuthState(state)) {
        setStatus('error')
        setErrorMessage('Estado de autorizacao invalido. Tente novamente.')
        clearOAuthState()
        return
      }

      // Branch on auth state: callback fires for two flows.
      //   1. ATTACH — any already-logged-in user (JWT in storage), whether
      //      from /settings clicking "Conectar Strava" or from
      //      UnlinkConfirmModal's "Continuar com Strava" reauth retry.
      //      Hits the protected /strava/token route, which ties Strava to
      //      that account (no blind lookup, so it's immune to the
      //      ghost-account bug) AND now mints a fresh `login_at`-bearing
      //      JWT pair, so both callers get a usable fresh session.
      //   2. LOGIN — user is logged-out and came back from /login clicking
      //      "Continuar com Strava". Hits the public /auth/strava route to
      //      upsert a user and receive a fresh JWT pair, then routes the
      //      same way Google login does (onboarding vs. /chat).
      // See .planning/fixes/strava-reauth-account-switch-bug.md.
      const isLoggedIn = authApi.isAuthenticated()
      const pendingUnlink =
        typeof window !== 'undefined' &&
        sessionStorage.getItem(WHATSAPP_PENDING_UNLINK_KEY) === '1'
      const pendingDeleteAccount =
        typeof window !== 'undefined' &&
        sessionStorage.getItem(ACCOUNT_DELETE_PENDING_KEY) === '1'

      try {
        if (isLoggedIn) {
          console.log('Attaching Strava to existing account...')
          const tokenResponse = await stravaApi.exchangeCode(code)
          if (tokenResponse.accessToken && tokenResponse.refreshToken) {
            tokenStorage.setTokens(
              tokenResponse.accessToken,
              tokenResponse.refreshToken,
              authApi.getUsername() || undefined
            )
          }
          clearOAuthState()
          setStatus('success')

          if (pendingUnlink) {
            sessionStorage.removeItem(WHATSAPP_PENDING_UNLINK_KEY)
            setTimeout(() => {
              router.replace('/settings?retry_unlink=1')
            }, 1500)
            return
          }

          if (pendingDeleteAccount) {
            sessionStorage.removeItem(ACCOUNT_DELETE_PENDING_KEY)
            setTimeout(() => {
              router.replace('/settings?retry_delete_account=1')
            }, 1500)
            return
          }

          setTimeout(() => {
            router.push('/settings?strava=connected')
          }, 1500)
        } else {
          console.log(
            pendingUnlink
              ? 'Re-authenticating with Strava for WhatsApp unlink retry...'
              : 'Logging in with Strava...'
          )
          const { accessToken, refreshToken, user } = await stravaApi.login(code)
          tokenStorage.setTokens(accessToken, refreshToken, user.username)
          clearOAuthState()
          setStatus('success')

          if (pendingUnlink) {
            sessionStorage.removeItem(WHATSAPP_PENDING_UNLINK_KEY)
            setTimeout(() => {
              router.replace('/settings?retry_unlink=1')
            }, 1500)
            return
          }

          // "Primeiro pelotão" gate: a pending account confirms its place
          // first. A failed check falls through to the usual routing (the
          // API interceptor still sends a pending account to the claim
          // screen on its first 403).
          try {
            const access = await accessApi.getAccess()
            if (access.status === 'pending') {
              router.replace(WAITLIST_ACCESS_PATH)
              return
            }
          } catch {
            // ignore
          }

          // Mirrors Google callback's onboarding check: a 200 on training/
          // profile means the user has finished onboarding; a 404 (or any
          // failure) routes the user there. The same backend rule applies
          // to a brand-new Strava account, so the UX stays consistent.
          try {
            await runmidApiClient.get('/api/v1/training/profile')
            router.replace('/chat')
          } catch {
            router.replace('/onboarding')
          }
        }
      } catch (err: unknown) {
        console.error('Strava callback error:', err)
        setStatus('error')

        const error = err as { response?: { status?: number; data?: { message?: string } } }
        if (error?.response?.data?.message) {
          setErrorMessage(error.response.data.message)
        } else {
          setErrorMessage(
            isLoggedIn
              ? 'Falha ao conectar com o Strava. Tente novamente.'
              : 'Falha ao entrar com o Strava. Tente novamente.'
          )
        }
        clearOAuthState()
      }
    }

    processCallback()
  }, [searchParams, router])

  return (
    <OAuthCallbackScreen
      status={status}
      provider="Strava"
      errorMessage={errorMessage}
      errorActionLabel="Voltar para configurações"
      onErrorAction={() => router.push('/settings')}
    />
  )
}

function LoadingFallback() {
  return <OAuthCallbackScreen status="processing" provider="Strava" />
}

export default function StravaCallbackPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <StravaCallbackContent />
    </Suspense>
  )
}
