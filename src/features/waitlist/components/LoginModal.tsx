'use client'

import Link from 'next/link'
import { X } from 'lucide-react'
import { SocialLoginButton } from '@/features/auth/components/SocialLoginButton'
import { LoginDivider } from '@/features/auth/components/LoginDivider'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { GOOGLE_INTEGRATION_ENABLED } from '@/shared/config/featureFlags'
import { useModalDismiss } from '../hooks/useModalDismiss'

interface LoginModalProps {
  isOpen: boolean
  onClose: () => void
  onSwitchToWaitlist: () => void
}

export function LoginModal({ isOpen, onClose, onSwitchToWaitlist }: LoginModalProps) {
  const { loginWithStrava, isConnectingStrava, loginWithGoogle, isConnectingGoogle, socialLoginError } = useAuth()

  useModalDismiss(isOpen, onClose)

  if (!isOpen) return null

  const handleSwitchToWaitlist = () => {
    onClose()
    onSwitchToWaitlist()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm bg-white rounded-[20px] p-7 sm:p-8"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center text-[#A8ADBE] hover:text-[#14162E] hover:bg-[#F5F6F7] transition-colors"
        >
          <X className="w-[18px] h-[18px]" />
        </button>

        <h2 className="font-display font-bold text-xl text-[#14162E] mb-2">Bem-vindo de volta!</h2>
        <p className="text-sm font-light leading-relaxed text-[#6B7088] mb-6">
          Entre com a conta que você usou no cadastro para falar com seu Coach.
        </p>

        {socialLoginError && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
            {socialLoginError}
          </div>
        )}

        <SocialLoginButton provider="strava" onClick={loginWithStrava} isLoading={isConnectingStrava} />

        {GOOGLE_INTEGRATION_ENABLED && (
          <>
            <LoginDivider />
            <SocialLoginButton provider="google" onClick={loginWithGoogle} isLoading={isConnectingGoogle} />
          </>
        )}

        <button
          type="button"
          onClick={handleSwitchToWaitlist}
          className="w-full mt-5 p-3.5 rounded-xl bg-[rgba(0,219,77,0.1)] border border-[rgba(0,219,77,0.3)] text-sm text-[#14162E] text-left transition-colors hover:bg-[rgba(0,219,77,0.15)]"
        >
          Ainda não tem cadastro? <span className="font-bold">Faça parte do primeiro pelotão</span>
        </button>

        <p className="text-center mt-5 text-xs text-[#A8ADBE]">
          Ao entrar, você concorda com nossos{' '}
          <Link href="/terms" className="text-[#14162E] font-semibold border-b-[1.5px] border-[#00DB4D]">
            Termos de Uso
          </Link>{' '}
          e{' '}
          <Link href="/privacy" className="text-[#14162E] font-semibold border-b-[1.5px] border-[#00DB4D]">
            Privacidade
          </Link>
        </p>
      </div>
    </div>
  )
}
