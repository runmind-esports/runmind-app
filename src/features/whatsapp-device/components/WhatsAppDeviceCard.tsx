'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Check, Loader2, Smartphone } from 'lucide-react'
import { useWhatsAppDevice } from '../hooks/useWhatsAppDevice'
import { getTranslations } from '../i18n/translations'
import { UnlinkConfirmModal } from './UnlinkConfirmModal'

export function WhatsAppDeviceCard() {
  const {
    isLinked,
    linkedPhone,
    linkedAt,
    isLoadingStatus,
    pendingPhone,
    sendOtp,
    isSendingOtp,
    sendOtpErrorCode,
    verifyOtp,
    isVerifying,
    verifyErrorCode,
    unlink,
    isUnlinking,
    unlinkErrorCode,
    cancelUnlink,
    reauthWithGoogle,
    reauthWithStrava,
    isConnectingGoogle,
    isConnectingStrava,
    cancelOtp,
  } = useWhatsAppDevice()
  const t = getTranslations()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [isUnlinkModalOpen, setIsUnlinkModalOpen] = useState(false)

  const wasUnlinkingRef = useRef(false)
  useEffect(() => {
    if (wasUnlinkingRef.current && !isUnlinking && unlinkErrorCode === null) {
      setIsUnlinkModalOpen(false)
    }
    wasUnlinkingRef.current = isUnlinking
  }, [isUnlinking, unlinkErrorCode])

  // Auto-retry: the user picked up a REAUTH_REQUIRED, completed a fresh
  // Google/Strava login, and the OAuth callback routed them here with
  // `?retry_unlink=1` (see useWhatsAppDevice's WHATSAPP_PENDING_UNLINK_KEY
  // and .planning/fixes/whatsapp-unlink-reauth-redesign.md). Re-open the
  // modal and re-fire the unlink call with the newly-minted JWT. Guarded
  // by a ref so it only ever fires once per mount, regardless of how
  // often `unlink`/`router` identities change across renders.
  const hasTriggeredRetryRef = useRef(false)
  useEffect(() => {
    if (hasTriggeredRetryRef.current) return
    if (searchParams.get('retry_unlink') !== '1') return
    if (isLoadingStatus) return
    if (!isLinked) return

    hasTriggeredRetryRef.current = true
    setIsUnlinkModalOpen(true)
    unlink()
    router.replace('/settings', { scroll: false })
  }, [searchParams, isLoadingStatus, isLinked, unlink, router])

  if (isLoadingStatus) {
    return (
      <div className="animate-pulse bg-background-tertiary h-12 w-full max-w-xs rounded-full" />
    )
  }

  // LINKED
  if (isLinked && !pendingPhone) {
    return (
      <div className="relative p-4 rounded-2xl transition-all duration-200 bg-accent/5">
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: '#25D366' }}
          >
            <Smartphone className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-display font-semibold text-sm text-foreground tracking-tight">
                {linkedPhone}
              </h3>
              <span className="flex items-center gap-1 px-2 py-0.5 bg-accent/15 text-accent text-[10px] font-bold rounded-full">
                <Check className="w-2.5 h-2.5" strokeWidth={3} />
                {t.statusLinked}
              </span>
            </div>
            <p className="text-[11px] text-foreground-muted leading-[1.4]">
              {t.linkedSincePrefix}
              {new Date(linkedAt ?? '').toLocaleDateString('pt-BR')}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsUnlinkModalOpen(true)}
          className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold transition-all hover:text-red-500 hover:bg-red-500/10"
        >
          {t.unlinkButton}
        </button>

        <UnlinkConfirmModal
          isOpen={isUnlinkModalOpen}
          phone={linkedPhone ?? ''}
          isSubmitting={isUnlinking}
          errorCode={unlinkErrorCode}
          onConfirm={unlink}
          onClose={() => {
            setIsUnlinkModalOpen(false)
            cancelUnlink()
          }}
          onReauthGoogle={reauthWithGoogle}
          onReauthStrava={reauthWithStrava}
          isConnectingGoogle={isConnectingGoogle}
          isConnectingStrava={isConnectingStrava}
        />
      </div>
    )
  }

  // AWAITING-CODE
  if (pendingPhone) {
    return (
      <div className="relative p-4 rounded-2xl transition-all duration-200 bg-background">
        <p className="text-[11px] text-foreground-muted leading-[1.4] mb-3">
          {t.awaitingCodeDescription} ({pendingPhone})
        </p>

        <input
          type="text"
          inputMode="numeric"
          maxLength={6}
          pattern="[0-9]*"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t.placeholderCode}
          className="w-full px-4 py-2.5 rounded-xl bg-background text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-accent placeholder:text-foreground-muted mb-3"
        />

        {verifyErrorCode === 'INVALID_OTP' && (
          <p className="text-red-400 text-xs mb-3">{t.errorInvalidCode}</p>
        )}

        {isVerifying ? (
          <div className="w-full flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold justify-center mb-3">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Verificando...
          </div>
        ) : (
          <button
            onClick={() => verifyOtp(code)}
            disabled={code.length !== 6}
            className="w-full px-4 py-2.5 rounded-full bg-foreground text-background text-xs font-bold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed mb-3"
          >
            {t.verifyButton}
          </button>
        )}

        <div className="flex items-center justify-center gap-4">
          <button
            onClick={() => sendOtp(pendingPhone)}
            className="text-xs text-foreground-muted underline hover:text-foreground"
          >
            {t.resendCode}
          </button>
          <button
            onClick={() => cancelOtp()}
            className="text-xs text-foreground-muted underline hover:text-foreground"
          >
            {t.changeNumber}
          </button>
        </div>
      </div>
    )
  }

  // NOT-LINKED
  return (
    <div className="relative p-4 rounded-2xl transition-all duration-200 bg-background">
      <input
        type="tel"
        inputMode="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder={t.placeholderPhone}
        className="w-full px-4 py-2.5 rounded-xl bg-background text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-accent placeholder:text-foreground-muted mb-3"
      />

      {sendOtpErrorCode === 'RATE_LIMITED' && (
        <p className="text-red-400 text-xs mb-3">{t.errorRateLimited}</p>
      )}
      {sendOtpErrorCode === 'DEVICE_ALREADY_LINKED' && (
        <p className="text-red-400 text-xs mb-3">{t.errorDeviceAlreadyLinked}</p>
      )}

      {isSendingOtp ? (
        <div className="w-full flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold justify-center">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Enviando...
        </div>
      ) : (
        <button
          onClick={() => sendOtp(phone)}
          disabled={phone.trim().length < 8}
          className="w-full px-4 py-2.5 rounded-full bg-foreground text-background text-xs font-bold transition-all hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t.sendCodeButton}
        </button>
      )}
    </div>
  )
}
