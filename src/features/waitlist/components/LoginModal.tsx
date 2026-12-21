'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { X } from 'lucide-react'
import { SocialLoginButton } from '@/features/auth/components/SocialLoginButton'
import { LoginDivider } from '@/features/auth/components/LoginDivider'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { GOOGLE_INTEGRATION_ENABLED } from '@/shared/config/featureFlags'

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  onSignUp: () => void
}

// Same shell as WaitlistModal, but for runners who already have an account
export function LoginModal({ isOpen, onClose, onSignUp }: LoginModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const {
    loginWithGoogle,
    isConnectingGoogle,
    loginWithStrava,
    isConnectingStrava,
    socialLoginError,
  } = useAuth()

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    dialogRef.current?.querySelector<HTMLButtonElement>('button[aria-label^="Entrar"]')?.focus()
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-[80] flex items-start sm:items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        className="relative my-6 w-full max-w-[480px] rounded-[20px] bg-white p-6 sm:p-8 text-[#14162E] shadow-[0_24px_64px_rgba(20,22,46,0.25)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full text-[#6B7088] transition-colors hover:bg-[#F5F6F7] hover:text-[#14162E]"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 id="login-title" className="pr-10 font-display text-[24px] sm:text-[28px] font-extrabold leading-tight tracking-tight">
          Bem-vindo de volta!
        </h2>
        <p className="mt-2 text-[14.5px] leading-relaxed text-[#6B7088]">
          Entre com a conta que você usou no cadastro para falar com seu Coach.
        </p>

        <div className="mt-6">
          {socialLoginError && (
            <p role="alert" className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-[13px] text-red-600">
              {socialLoginError}
            </p>
          )}

          <SocialLoginButton provider="strava" onClick={loginWithStrava} isLoading={isConnectingStrava} />

          {GOOGLE_INTEGRATION_ENABLED && (
            <>
              <LoginDivider />
              <SocialLoginButton provider="google" onClick={loginWithGoogle} isLoading={isConnectingGoogle} />
            </>
          )}
        </div>

        <div className="mt-6 rounded-xl border border-[rgba(0,219,77,0.3)] bg-[rgba(0,219,77,0.08)] px-4 py-3 text-center text-[14px] text-[#14162E]">
          Ainda não tem cadastro?{' '}
          <button
            type="button"
            onClick={onSignUp}
            className="font-bold underline decoration-[#00DB4D] decoration-2 underline-offset-4 hover:text-[#00A83B]"
          >
            Faça parte do primeiro pelotão
          </button>
        </div>

        <p className="mt-5 text-center text-xs text-[#A8ADBE]">
          Ao entrar, você concorda com nossos{' '}
          <Link href="/terms" className="font-semibold text-[#14162E] border-b-[1.5px] border-[#00DB4D]">
            Termos de Uso
          </Link>
          {' '}e{' '}
          <Link href="/privacy" className="font-semibold text-[#14162E] border-b-[1.5px] border-[#00DB4D]">
            Privacidade
          </Link>
        </p>
      </div>
    </div>
  )
}
