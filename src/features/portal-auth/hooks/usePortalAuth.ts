'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AxiosError } from 'axios'
import { portalAuthApi } from '../services/portalAuthApi'
import type { PortalLoginInput } from '../types/portal-auth.types'

export function usePortalAuth() {
  const router = useRouter()
  const [isLoggingIn, setIsLoggingIn] = useState(false)
  const [loginError, setLoginError] = useState<string | null>(null)

  const login = async (input: PortalLoginInput) => {
    setIsLoggingIn(true)
    setLoginError(null)
    try {
      await portalAuthApi.login(input)
      const role = portalAuthApi.getRole()
      router.push(role === 'trainer' ? '/portal/trainer' : '/portal/promo-codes')
    } catch (err) {
      if (err instanceof AxiosError && err.response?.status === 401) {
        setLoginError('Email ou senha inválidos.')
      } else {
        setLoginError('Erro ao entrar. Tente novamente.')
      }
    } finally {
      setIsLoggingIn(false)
    }
  }

  const logout = () => {
    portalAuthApi.logout()
    router.push('/portal/login')
  }

  return {
    login,
    isLoggingIn,
    loginError,
    logout,
    isAuthenticated: portalAuthApi.isAuthenticated(),
    role: portalAuthApi.getRole(),
    email: portalAuthApi.getEmail(),
    id: portalAuthApi.getId(),
  }
}
