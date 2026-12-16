'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Check, Smartphone } from 'lucide-react'
import { WhatsAppCTA } from '@/features/whatsapp-cta'
import { useWhatsAppDevice } from '../hooks/useWhatsAppDevice'
import { getTranslations } from '../i18n/translations'
import { UnlinkConfirmModal } from './UnlinkConfirmModal'

export function WhatsAppDeviceCard() {
  const {
    isLinked,
    linkedPhone,
    linkedAt,
    isLoadingStatus,
    unlink,
    isUnlinking,
    unlinkErrorCode,
    unlinkFailed,
    cancelUnlink,
    reauthWithGoogle,
    reauthWithStrava,
    isConnectingGoogle,
    isConnectingStrava,
    hasEmailOnFile,
    sendCode,
    isSendingCode,
    sendCodeErrorCode,
    verifyCode,
    isVerifyingCode,
    verifyCodeErrorCode,
  } = useWhatsAppDevice()
  const t = getTranslations()
  const router = useRouter()
  const searchParams = useSearchParams()

  const [isUnlinkModalOpen, setIsUnlinkModalOpen] = useState(false)

  const wasUnlinkingRef = useRef(false)
  useEffect(() => {
    if (wasUnlinkingRef.current && !isUnlinking && !unlinkFailed) {
      setIsUnlinkModalOpen(false)
    }
    wasUnlinkingRef.current = isUnlinking
  }, [isUnlinking, unlinkFailed])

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

    // Set the guard and clear the URL param unconditionally once we've
    // decided *not* to wait any longer (status has resolved) -- even if
    // isLinked turns out to be false right now. Otherwise a stale
    // ?retry_unlink=1 left in the URL (device was unlinked elsewhere while
    // the OAuth redirect was in flight) could re-fire this effect and
    // auto-unlink the device later in the same session, if the user
    // re-links without a full page reload (WR-04).
    hasTriggeredRetryRef.current = true
    router.replace('/settings', { scroll: false })

    if (!isLinked) return

    setIsUnlinkModalOpen(true)
    unlink()
  }, [searchParams, isLoadingStatus, isLinked, unlink, router])

  // Phase 22: auto-fire the email-OTP send the moment the modal enters its
  // REAUTH_REQUIRED step, for users who have an email on file (D-22-3).
  // Ref-guarded so it fires exactly once per reauth-step entry, mirroring
  // hasTriggeredRetryRef above -- without this guard, React's re-render
  // semantics could burn the user's one ZeptoMail send multiple times
  // (RESEARCH.md Pitfall 3). Reset in the modal's onClose handler below so
  // reopening the modal re-fires the auto-send on the next REAUTH_REQUIRED.
  const hasTriggeredSendCodeRef = useRef(false)
  useEffect(() => {
    if (hasTriggeredSendCodeRef.current) return
    if (unlinkErrorCode !== 'REAUTH_REQUIRED') return
    if (hasEmailOnFile !== true) return

    hasTriggeredSendCodeRef.current = true
    sendCode()
  }, [unlinkErrorCode, hasEmailOnFile, sendCode])

  if (isLoadingStatus) {
    return (
      <div className="animate-pulse bg-background-tertiary h-12 w-full max-w-xs rounded-full" />
    )
  }

  // LINKED
  if (isLinked) {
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
          unlinkFailed={unlinkFailed}
          onConfirm={unlink}
          onClose={() => {
            setIsUnlinkModalOpen(false)
            cancelUnlink()
            hasTriggeredSendCodeRef.current = false
          }}
          onReauthGoogle={reauthWithGoogle}
          onReauthStrava={reauthWithStrava}
          isConnectingGoogle={isConnectingGoogle}
          isConnectingStrava={isConnectingStrava}
          hasEmailOnFile={hasEmailOnFile}
          isSendingCode={isSendingCode}
          sendCodeErrorCode={sendCodeErrorCode}
          isVerifyingCode={isVerifyingCode}
          verifyCodeErrorCode={verifyCodeErrorCode}
          onVerifyCode={verifyCode}
          onResendCode={sendCode}
        />
      </div>
    )
  }

  // NOT-LINKED — OTP-based linking is deferred until the production WABA
  // clears Meta's Authentication-template volume threshold (see
  // .planning/fixes/device-link-uses-wame-flow.md). Reuses the already-
  // working wa.me/QR flow (Phase 19) for both first-time linking and
  // re-linking after an unlink, same as onboarding's PlanilhaScreen and
  // the Settings "WhatsApp" tab above.
  return (
    <div className="relative p-4 rounded-2xl transition-all duration-200 bg-background">
      <WhatsAppCTA variant="primary" showQR className="w-full" />
    </div>
  )
}
