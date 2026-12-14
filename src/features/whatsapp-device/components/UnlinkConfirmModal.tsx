'use client'

import { useState } from 'react'
import { Loader2, X } from 'lucide-react'
import { getTranslations } from '../i18n/translations'
import { WhatsAppDeviceErrorCode } from '../types/whatsapp-device.types'

interface UnlinkConfirmModalProps {
  isOpen: boolean
  phone: string
  isSubmitting: boolean
  errorCode: WhatsAppDeviceErrorCode
  onConfirm: (password: string) => void
  onClose: () => void
}

export function UnlinkConfirmModal({
  isOpen,
  phone,
  isSubmitting,
  errorCode,
  onConfirm,
  onClose,
}: UnlinkConfirmModalProps) {
  const [password, setPassword] = useState('')

  if (!isOpen) return null

  const t = getTranslations()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="relative mx-4 w-full max-w-sm bg-background-secondary rounded-2xl border border-border p-8 text-center animate-in zoom-in-95 fade-in duration-300">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-foreground-muted hover:text-foreground transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <h2 className="font-display font-bold text-xl text-foreground mb-2">
          {t.modalTitle}
        </h2>
        <p className="text-sm text-foreground-muted mb-6">
          {t.modalDescription} ({phone})
        </p>

        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t.passwordPlaceholder}
          className="w-full px-4 py-2.5 rounded-xl bg-background text-foreground text-sm border border-border focus:outline-none focus:ring-2 focus:ring-accent placeholder:text-foreground-muted mb-4"
        />

        {errorCode === 'INVALID_PASSWORD' && (
          <p className="text-red-400 text-xs mb-4">{t.errorWrongPassword}</p>
        )}

        <div className="flex flex-col gap-3">
          {isSubmitting ? (
            <div className="w-full flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold justify-center">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Confirmando...
            </div>
          ) : (
            <button
              onClick={() => onConfirm(password)}
              disabled={password.length === 0}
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
      </div>
    </div>
  )
}
