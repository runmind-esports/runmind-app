'use client'

import { Loader2, X } from 'lucide-react'
import { AccountErrorCode } from '../types/account.types'
import { GOOGLE_INTEGRATION_ENABLED } from '@/shared/config/featureFlags'

interface DeleteAccountModalProps {
  isOpen: boolean
  email: string | null
  isSubmitting: boolean
  errorCode: AccountErrorCode
  hasGenericError: boolean
  onConfirm: () => void
  onClose: () => void
  onReauthGoogle: () => void
  onReauthStrava: () => void
  isConnectingGoogle: boolean
  isConnectingStrava: boolean
}

/**
 * Two-step delete-account flow (no credential input -- RunMind has no
 * credential-based auth, Google/Strava OAuth only). Mirrors
 * UnlinkConfirmModal in src/features/whatsapp-device:
 *
 * 1. Plain confirmation, with the irreversible consequences spelled out
 *    (see src/app/data-deletion/page.tsx for the exact scope promised).
 *    Calling `onConfirm` fires the DELETE request directly.
 * 2. If the backend responds `401 REAUTH_REQUIRED`, this same modal
 *    swaps to a "confirm your identity" step with both OAuth options.
 */
export function DeleteAccountModal({
  isOpen,
  email,
  isSubmitting,
  errorCode,
  hasGenericError,
  onConfirm,
  onClose,
  onReauthGoogle,
  onReauthStrava,
  isConnectingGoogle,
  isConnectingStrava,
}: DeleteAccountModalProps) {
  if (!isOpen) return null

  const needsReauth = errorCode === 'REAUTH_REQUIRED'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative mx-4 w-full max-w-sm bg-background-secondary rounded-2xl border border-border p-8 text-center animate-in zoom-in-95 fade-in duration-300">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-foreground-muted hover:text-foreground transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {needsReauth ? (
          <>
            <h2 className="font-display font-bold text-xl text-foreground mb-2">
              Confirme sua identidade
            </h2>
            <p className="text-sm text-foreground-muted mb-6">
              Por segurança, confirme sua identidade continuando com Google ou Strava antes de
              excluir sua conta.
            </p>

            <div className="flex flex-col gap-3">
              {GOOGLE_INTEGRATION_ENABLED && (
                <button
                  onClick={onReauthGoogle}
                  disabled={isConnectingGoogle || isConnectingStrava}
                  className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isConnectingGoogle && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Continuar com Google
                </button>
              )}
              <button
                onClick={onReauthStrava}
                disabled={isConnectingGoogle || isConnectingStrava}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isConnectingStrava && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Continuar com Strava
              </button>
              <button
                onClick={onClose}
                className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
              >
                Cancelar
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="font-display font-bold text-xl text-foreground mb-2">
              Excluir sua conta permanentemente?
            </h2>
            <p className="text-sm text-foreground-muted mb-3">
              Essa ação é imediata e não pode ser desfeita. Serão apagados:
            </p>
            <ul className="text-sm text-foreground-muted text-left list-disc list-inside mb-4 space-y-1">
              <li>Seu perfil de corredor e planos de treino</li>
              <li>Conexões com Strava e Google Health</li>
              <li>Vínculo e histórico de conversas no WhatsApp</li>
              <li>Seu saldo de RunPoints</li>
              <li>Sua assinatura, se houver uma ativa</li>
            </ul>
            {email && (
              <p className="text-xs text-foreground-muted mb-6">
                Conta: <span className="font-medium text-foreground">{email}</span>
              </p>
            )}

            {hasGenericError && (
              <p className="text-xs text-red-500 mb-4">
                Não foi possível excluir sua conta agora. Tente novamente.
              </p>
            )}

            <div className="flex flex-col gap-3">
              {isSubmitting ? (
                <div className="w-full flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold justify-center">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Excluindo...
                </div>
              ) : (
                <button
                  onClick={onConfirm}
                  className="w-full px-4 py-2.5 rounded-full bg-red-500 text-white text-sm font-bold transition-all hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Excluir minha conta
                </button>
              )}
              <button
                onClick={onClose}
                className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
              >
                Cancelar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
