'use client'

import { useEffect, useState, useCallback } from 'react'
import { Check, Copy, X } from 'lucide-react'
import { QRCodeSVG } from 'qrcode.react'
import { useModalDismiss } from '@/features/waitlist/hooks/useModalDismiss'
import { subscriptionApi } from '../services/subscriptionApi'
import { PixChargeResponse, PixChargeStatus } from '../types/subscription.types'

interface PixCheckoutModalProps {
  charge: PixChargeResponse
  onClose: () => void
  onConfirmed: () => void
}

function secondsUntil(iso: string): number {
  return Math.max(0, Math.floor((new Date(iso).getTime() - Date.now()) / 1000))
}

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

// Shows the Pix QR/copia-e-cola for a charge already created by the
// backend, and polls its status until it's confirmed or expires --
// there's no redirect-based completion like Stripe Checkout's
// successURL, since the payer confirms in their own banking app.
export function PixCheckoutModal({ charge, onClose, onConfirmed }: PixCheckoutModalProps) {
  const [status, setStatus] = useState<PixChargeStatus>('pending')
  const [secondsLeft, setSecondsLeft] = useState(() => secondsUntil(charge.expiresAt))
  const [copied, setCopied] = useState(false)

  useModalDismiss(true, onClose)

  useEffect(() => {
    if (status !== 'pending') return

    const countdown = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setStatus('expired')
          return 0
        }
        return prev - 1
      })
    }, 1000)

    const poll = setInterval(async () => {
      try {
        const { status: current } = await subscriptionApi.getPixChargeStatus(charge.txid)
        if (current === 'confirmed') {
          setStatus('confirmed')
        } else if (current === 'expired') {
          setStatus('expired')
        }
      } catch (err) {
        console.error('Error polling pix charge status:', err)
      }
    }, 4000)

    return () => {
      clearInterval(countdown)
      clearInterval(poll)
    }
  }, [charge.txid, status])

  useEffect(() => {
    if (status === 'confirmed') onConfirmed()
  }, [status, onConfirmed])

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(charge.copiaECola)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [charge.copiaECola])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative mx-4 w-full max-w-sm bg-background-secondary rounded-2xl border border-border p-8 text-center animate-in zoom-in-95 fade-in duration-300">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-foreground-muted hover:text-foreground transition-colors"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {status === 'confirmed' ? (
          <>
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-500/15 flex items-center justify-center animate-in zoom-in-50 duration-500">
                <Check className="w-10 h-10 text-green-400" />
              </div>
            </div>
            <h2 className="font-display font-bold text-xl text-foreground mb-2">
              Pagamento confirmado!
            </h2>
            <p className="text-sm text-foreground-muted mb-6">
              Seu plano já está ativo.
            </p>
            <button
              onClick={onClose}
              className="w-full px-4 py-2.5 rounded-full bg-foreground text-background text-sm font-bold transition-all hover:opacity-90"
            >
              Fechar
            </button>
          </>
        ) : status === 'expired' ? (
          <>
            <h2 className="font-display font-bold text-xl text-foreground mb-2">
              Cobrança expirada
            </h2>
            <p className="text-sm text-foreground-muted mb-6">
              Essa cobrança Pix não foi paga a tempo. Feche e gere uma nova pra tentar de novo.
            </p>
            <button
              onClick={onClose}
              className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
            >
              Fechar
            </button>
          </>
        ) : (
          <>
            <h2 className="font-display font-bold text-xl text-foreground mb-1">
              Pague com Pix
            </h2>
            <p className="text-xs text-foreground-muted mb-4">
              Expira em {formatCountdown(secondsLeft)}
            </p>

            <div className="flex justify-center mb-4">
              <div className="rounded-xl bg-white p-3">
                <QRCodeSVG value={charge.copiaECola} size={180} bgColor="#FFFFFF" fgColor="#14162E" level="M" />
              </div>
            </div>

            <button
              onClick={handleCopy}
              className="w-full flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80 mb-3"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-accent" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copiado!' : 'Copiar código'}
            </button>

            <p className="text-xs text-foreground-muted">
              Abra o app do seu banco, escaneie o QR code ou cole o código copia-e-cola.
            </p>
          </>
        )}
      </div>
    </div>
  )
}
