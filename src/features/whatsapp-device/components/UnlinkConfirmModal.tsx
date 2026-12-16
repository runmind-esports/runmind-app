'use client'

import { useEffect, useRef, useState } from 'react'
import { Loader2, X } from 'lucide-react'
import { getTranslations } from '../i18n/translations'
import { WhatsAppDeviceErrorCode } from '../types/whatsapp-device.types'
import { GOOGLE_INTEGRATION_ENABLED } from '@/shared/config/featureFlags'

interface UnlinkConfirmModalProps {
  isOpen: boolean
  phone: string
  isSubmitting: boolean
  errorCode: WhatsAppDeviceErrorCode
  unlinkFailed: boolean
  onConfirm: () => void
  onClose: () => void
  onReauthGoogle: () => void
  onReauthStrava: () => void
  isConnectingGoogle: boolean
  isConnectingStrava: boolean
  hasEmailOnFile: boolean
  isSendingCode: boolean
  sendCodeErrorCode: WhatsAppDeviceErrorCode
  isVerifyingCode: boolean
  verifyCodeErrorCode: WhatsAppDeviceErrorCode
  onVerifyCode: (code: string) => void
  onResendCode: () => void
}

/**
 * Two-step unlink flow (no credential input -- RunMind has no
 * credential-based auth, Google/Strava OAuth only):
 *
 * 1. Plain confirmation ("Tem certeza...?"). Calling `onConfirm` fires
 *    the DELETE request directly; if the caller's JWT is already fresh
 *    (e.g. they just logged in moments ago) it succeeds immediately.
 * 2. If the backend responds `401 REAUTH_REQUIRED`, this same modal
 *    swaps to a "confirm your identity" step. As of Phase 22
 *    (22-UI-SPEC.md), this step is a 6-state machine:
 *      A. Auto-sending   -- sendCode fires automatically (D-22-3), loading row
 *      B. Code-input ready -- 6-digit input + Confirmar/Reenviar/Cancelar
 *      C. Verifying      -- submit button shows a spinner
 *      D. Invalid code   -- inline error under the input, stays on step B
 *      E. Send failure   -- generic error banner + "Tentar novamente" (D-22-6:
 *         never falls back to OAuth here)
 *      F. No email on file -- the original, unmodified Google/Strava OAuth
 *         buttons (D-22-5) in the same visual slot, only the description
 *         copy changes. This is a data-availability fallback, not dead
 *         code -- see `.planning/fixes/whatsapp-unlink-reauth-redesign.md`
 *         and 22-RESEARCH.md (most current prod users have no email on
 *         file, since Strava-only signups never get an Email field).
 */
export function UnlinkConfirmModal({
  isOpen,
  phone,
  isSubmitting,
  errorCode,
  unlinkFailed,
  onConfirm,
  onClose,
  onReauthGoogle,
  onReauthStrava,
  isConnectingGoogle,
  isConnectingStrava,
  hasEmailOnFile,
  isSendingCode,
  sendCodeErrorCode,
  isVerifyingCode,
  verifyCodeErrorCode,
  onVerifyCode,
  onResendCode,
}: UnlinkConfirmModalProps) {
  const t = getTranslations()
  const needsReauth = errorCode === 'REAUTH_REQUIRED'

  const [code, setCode] = useState('')
  const [cooldown, setCooldown] = useState(0)

  // 60s resend cooldown timer (D-22-4). Uses the functional setState
  // updater form to avoid stale-closure bugs inside the interval callback
  // (RESEARCH.md Pattern 4 / Pitfall 4).
  useEffect(() => {
    if (cooldown <= 0) return
    const interval = setInterval(() => setCooldown((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(interval)
  }, [cooldown])

  // Starts the cooldown the moment a send completes successfully -- i.e.
  // isSendingCode transitions true -> false with no sendCodeErrorCode.
  // Ref-guarded to detect the transition, consistent with this codebase's
  // existing one-shot-effect convention (see WhatsAppDeviceCard's
  // hasTriggeredRetryRef).
  const wasSendingCodeRef = useRef(false)
  useEffect(() => {
    if (wasSendingCodeRef.current && !isSendingCode && !sendCodeErrorCode) {
      setCooldown(60)
    }
    wasSendingCodeRef.current = isSendingCode
  }, [isSendingCode, sendCodeErrorCode])

  // State D: clear the input the moment a fresh INVALID_CODE error
  // arrives, so the user doesn't resubmit the same wrong code.
  useEffect(() => {
    if (verifyCodeErrorCode === 'INVALID_CODE') {
      setCode('')
    }
  }, [verifyCodeErrorCode])

  // Reset local code-input/cooldown state when the modal is freshly
  // reopened (isOpen transitions false -> true). The component instance
  // itself is never unmounted by the parent card, so without this guard
  // a previously-typed/invalid code or a stale cooldown would leak into
  // the next unlink attempt.
  const wasOpenRef = useRef(false)
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      setCode('')
      setCooldown(0)
    }
    wasOpenRef.current = isOpen
  }, [isOpen])

  if (!isOpen) return null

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

            {!hasEmailOnFile ? (
              // State F: no email on file -- existing OAuth fallback kept
              // byte-for-byte, only the description copy changes (D-22-5).
              <>
                <p className="text-sm text-foreground-muted mb-6">
                  {t.errorReauthRequiredNoEmail}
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
            ) : sendCodeErrorCode ? (
              // State E: send failed (EMAIL_SEND_FAILED/RATE_LIMITED) --
              // generic error + retry. Never falls back to OAuth (D-22-6).
              <>
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center mb-3">
                  {t.errorEmailSendFailed}
                </div>
                <div className="flex flex-col gap-3">
                  <button
                    onClick={onResendCode}
                    className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
                  >
                    {t.retryButton}
                  </button>
                  <button
                    onClick={onClose}
                    className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
                  >
                    {t.cancelButton}
                  </button>
                </div>
              </>
            ) : isSendingCode ? (
              // State A: auto-sending -- no input, no buttons yet.
              <>
                <p className="text-sm text-foreground-muted mb-6">{t.reauthEmailDescription}</p>
                <div className="w-full flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold justify-center">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  {t.sendingCodeLabel}
                </div>
              </>
            ) : (
              // States B/C/D: code was sent successfully -- render the
              // code-input UI.
              <>
                <p className="text-sm text-foreground-muted mb-6">{t.reauthEmailDescription}</p>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[0-9]*"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder={t.codeInputPlaceholder}
                  className="w-full px-4 py-2.5 rounded-xl bg-background-tertiary text-foreground text-center text-lg font-bold tracking-[0.3em] border border-border focus:outline-none focus:ring-2 focus:ring-accent placeholder:text-foreground-muted placeholder:tracking-normal placeholder:text-sm placeholder:font-normal mb-3"
                />
                {verifyCodeErrorCode === 'INVALID_CODE' && (
                  <p className="text-xs text-red-400 mt-1 mb-3">{t.errorInvalidCode}</p>
                )}
                {verifyCodeErrorCode && verifyCodeErrorCode !== 'INVALID_CODE' && (
                  <p className="text-xs text-red-400 mt-1 mb-3">{t.errorGeneric}</p>
                )}

                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => onVerifyCode(code)}
                    disabled={code.length !== 6 || isVerifyingCode}
                    className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isVerifyingCode && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    {isVerifyingCode ? t.verifyingCodeLabel : 'Confirmar código'}
                  </button>
                  <button
                    onClick={onResendCode}
                    disabled={cooldown > 0}
                    className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {cooldown > 0
                      ? `${t.resendCodeCooldownPrefix}${cooldown}s`
                      : t.resendCodeButton}
                  </button>
                  <button
                    onClick={onClose}
                    className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
                  >
                    {t.cancelButton}
                  </button>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <h2 className="font-display font-bold text-xl text-foreground mb-2">
              {t.modalTitle}
            </h2>
            <p className="text-sm text-foreground-muted mb-6">
              {t.modalDescription} ({phone})
            </p>

            {unlinkFailed && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs text-center mb-3">
                {t.errorGeneric}
              </div>
            )}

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
