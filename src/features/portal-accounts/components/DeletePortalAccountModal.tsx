'use client'

import { Loader2, X } from 'lucide-react'

interface DeletePortalAccountModalProps {
  isOpen: boolean
  email: string | null
  isSubmitting: boolean
  errorMessage: string | null
  onConfirm: () => void
  onClose: () => void
}

export function DeletePortalAccountModal({
  isOpen,
  email,
  isSubmitting,
  errorMessage,
  onConfirm,
  onClose,
}: DeletePortalAccountModalProps) {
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

        <h2 className="font-display font-bold text-xl text-foreground mb-2">Excluir usuário?</h2>
        <p className="text-sm text-foreground-muted mb-6">
          {email ? (
            <>
              A conta <span className="font-medium text-foreground">{email}</span> perderá acesso ao Portal
              RunMind imediatamente. Essa ação não pode ser desfeita.
            </>
          ) : (
            'Essa ação não pode ser desfeita.'
          )}
        </p>

        {errorMessage && <p className="text-xs text-red-500 mb-4">{errorMessage}</p>}

        <div className="flex flex-col gap-3">
          {isSubmitting ? (
            <div className="w-full flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-background-tertiary text-foreground-muted text-xs font-bold justify-center">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Excluindo...
            </div>
          ) : (
            <button
              onClick={onConfirm}
              className="w-full px-4 py-2.5 rounded-full bg-red-500 text-white text-sm font-bold transition-all hover:bg-red-600"
            >
              Excluir usuário
            </button>
          )}
          <button
            onClick={onClose}
            className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  )
}
