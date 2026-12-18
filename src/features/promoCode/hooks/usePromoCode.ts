'use client'

import { useCallback, useRef, useState } from 'react'
import { AxiosError } from 'axios'
import { promoCodeApi } from '../services/promoCodeApi'
import { PromoCodeValidation } from '../types/promoCode.types'

const VALIDATE_DEBOUNCE_MS = 500

const ERROR_MESSAGES: Record<string, string> = {
  PROMO_CODE_NOT_FOUND: 'Código inválido.',
  PROMO_CODE_INACTIVE: 'Esse código não está mais ativo.',
  PROMO_CODE_EXPIRED: 'Esse código expirou.',
  PROMO_CODE_EXHAUSTED: 'Esse código já atingiu o limite de uso.',
  PROMO_CODE_TIER_MISMATCH: 'Esse código não é válido para esse plano.',
  PROMO_CODE_ALREADY_REDEEMED: 'Você já usou esse código.',
}
const DEFAULT_ERROR_MESSAGE = 'Não foi possível validar o código. Tente novamente.'

interface ErrorBodyShape {
  code?: unknown
}

function extractErrorMessage(error: unknown): string {
  if (!(error instanceof AxiosError)) return DEFAULT_ERROR_MESSAGE
  const data = error.response?.data as ErrorBodyShape | undefined
  const code = typeof data?.code === 'string' ? data.code : undefined
  return (code && ERROR_MESSAGES[code]) || DEFAULT_ERROR_MESSAGE
}

interface UsePromoCodeOptions {
  /** Plan tier ("pro" | "premium") to gate against — omit to skip tier checks (e.g. at onboarding). */
  tier?: string
  /** 'validate' previews only (Plans screen); 'pending' persists the code to the account (onboarding). */
  mode?: 'validate' | 'pending'
}

export function usePromoCode({ tier, mode = 'validate' }: UsePromoCodeOptions = {}) {
  const [code, setCode] = useState('')
  const [result, setResult] = useState<PromoCodeValidation | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout>>()

  const check = useCallback(
    async (value: string) => {
      setIsValidating(true)
      setError(null)
      try {
        const data = mode === 'pending' ? await promoCodeApi.savePending(value) : await promoCodeApi.validate(value, tier)
        setResult(data)
      } catch (err) {
        setResult(null)
        setError(extractErrorMessage(err))
      } finally {
        setIsValidating(false)
      }
    },
    [mode, tier]
  )

  const onChangeCode = useCallback(
    (value: string) => {
      setCode(value)
      setResult(null)
      setError(null)
      if (debounceRef.current) clearTimeout(debounceRef.current)

      const trimmed = value.trim()
      if (!trimmed) return

      debounceRef.current = setTimeout(() => check(trimmed), VALIDATE_DEBOUNCE_MS)
    },
    [check]
  )

  const reset = useCallback(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setCode('')
    setResult(null)
    setError(null)
    setIsValidating(false)
  }, [])

  return { code, onChangeCode, result, isValidating, error, reset }
}
