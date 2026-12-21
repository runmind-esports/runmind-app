'use client'

import { Suspense, useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { garminApi } from '@/features/garmin/services/garminApi'
import { validateOAuthState, consumeCodeVerifier, clearOAuthState } from '@/features/garmin/utils/oauth'
import { authApi } from '@/features/auth/services/authApi'
import { tokenStorage, runmidApiClient } from '@/shared/lib/apiClient'

function RunmindLogo() {
  return <img src="/brand/runmind-logo.svg" alt="Runmind" width={40} height={40} />
}

function SpinnerIcon() {
  return (
    <svg className="animate-spin" width="24" height="24" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="#E5E5EA" strokeWidth="3"/>
      <path d="M12 2C6.48 2 2 6.48 2 12" stroke="#00DB4D" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  )
}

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
    <div className="min-h-screen bg-[#F5F6F7] flex items-center justify-center p-5">
      <div className="w-full max-w-[400px] bg-white rounded-2xl border-[1.5px] border-[rgba(20,22,46,0.09)] shadow-[0_8px_32px_rgba(20,22,46,0.08)] p-8 text-center">
        <div className="mb-6 flex justify-center">
          <RunmindLogo />
        </div>

        {status === 'processing' && (
          <>
            <div className="mb-4 flex justify-center">
              <SpinnerIcon />
            </div>
            <h1 className="font-['Poppins',sans-serif] font-bold text-[18px] text-[#14162E] mb-2">
              Conectando com Garmin...
            </h1>
            <p className="text-[14px] text-[#6B7088]">
              Aguarde enquanto finalizamos a conexao.
            </p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="mb-4 flex justify-center">
              <div className="w-12 h-12 rounded-full bg-[#00DB4D] flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12L10 17L20 7" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>
            <h1 className="font-['Poppins',sans-serif] font-bold text-[18px] text-[#14162E] mb-2">
              Garmin conectado!
            </h1>
            <p className="text-[14px] text-[#6B7088]">
              Redirecionando...
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="mb-4 flex justify-center">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path d="M6 18L18 6M6 6L18 18" stroke="#DC2626" strokeWidth="3" strokeLinecap="round"/>
                </svg>
              </div>
            </div>
            <h1 className="font-['Poppins',sans-serif] font-bold text-[18px] text-[#14162E] mb-2">
              Erro na conexao
            </h1>
            <p className="text-[14px] text-[#6B7088] mb-6">
              {errorMessage}
            </p>
            <button
              onClick={() => router.push('/settings')}
              className="w-full py-3 bg-[#14162E] text-white rounded-xl text-[14px] font-bold transition-all hover:bg-[#1C2040]">
              Voltar para configurações
            </button>
          </>
        )}
      </div>
    </div>
  )
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-[#F5F6F7] flex items-center justify-center p-5">
      <div className="w-full max-w-[400px] bg-white rounded-2xl border-[1.5px] border-[rgba(20,22,46,0.09)] shadow-[0_8px_32px_rgba(20,22,46,0.08)] p-8 text-center">
        <div className="mb-6 flex justify-center">
          <RunmindLogo />
        </div>
        <div className="mb-4 flex justify-center">
          <SpinnerIcon />
        </div>
        <h1 className="font-['Poppins',sans-serif] font-bold text-[18px] text-[#14162E] mb-2">
          Carregando...
        </h1>
      </div>
    </div>
  )
}

export default function GarminCallbackPage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <GarminCallbackContent />
    </Suspense>
  )
}
