'use client'

import { Loader2, X } from 'lucide-react'
import { getTranslations } from '../i18n/translations'
import { WhatsAppDeviceErrorCode } from '../types/whatsapp-device.types'
import { GOOGLE_INTEGRATION_ENABLED } from '@/shared/config/featureFlags'

interface UnlinkConfirmModalProps {
  isOpen: boolean
  phone: string
  isSubmitting: boolean
  errorCode: WhatsAppDeviceErrorCode
  onConfirm: () => void
  onClose: () => void
  onReauthGoogle: () => void
  onReauthStrava: () => void
  isConnectingGoogle: boolean
  isConnectingStrava: boolean
}

/**
 * Two-step unlink flow (no credential input -- RunMind has no
 * credential-based auth, Google/Strava OAuth only):
 *
 * 1. Plain confirmation ("Tem certeza...?"). Calling `onConfirm` fires
 *    the DELETE request directly; if the caller's JWT is already fresh
 *    (e.g. they just logged in moments ago) it succeeds immediately.
 * 2. If the backend responds `401 REAUTH_REQUIRED`, this same modal
 *    swaps to a "confirm your identity" step with both OAuth options --
 *    the person picks Google or Strava, we never guess which one they
 *    use. See `.planning/fixes/whatsapp-unlink-reauth-redesign.md`.
 */
export function UnlinkConfirmModal({
  isOpen,
  phone,
  isSubmitting,
  errorCode,
  onConfirm,
  onClose,
  onReauthGoogle,
  onReauthStrava,
  isConnectingGoogle,
  isConnectingStrava,
}: UnlinkConfirmModalProps) {
  if (!isOpen) return null

  const t = getTranslations()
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
              {t.reauthTitle}
            </h2>
            <p className="text-sm text-foreground-muted mb-6">
              {t.errorReauthRequired}
            </p>

            <div className="flex flex-col gap-3">
              {GOOGLE_INTEGRATION_ENABLED && (
                <button
                  onClick={onReauthGoogle}
                  disabled={isConnectingGoogle || isConnectingStrava}
                  className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isConnectingGoogle && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {t.reauthGoogleButton}
                </button>
              )}
              <button
                onClick={onReauthStrava}
                disabled={isConnectingGoogle || isConnectingStrava}
                className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isConnectingStrava && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {t.reauthStravaButton}
              </button>
              <button
                onClick={onClose}
                className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
              >
                {t.cancelButton}
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="font-display font-bold text-xl text-foreground mb-2">
              {t.modalTitle}
            </h2>
            <p className="text-sm text-foreground-muted mb-6">
              {t.modalDescription} ({phone})
            </p>

            <div className="flex flex-col gap-3">
              {isSubmitting ? (
                <div className="w-full flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold justify-center">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Confirmando...
                </div>
              ) : (
                <button
                  onClick={onConfirm}
                  className="w-full px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {t.confirmButton}
                </button>
              )}
              <button
                onClick={onClose}
                className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
              >
                {t.cancelButton}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
