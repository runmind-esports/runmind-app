'use client'

import { useEffect, useState, FormEvent } from 'react'
import { Loader2, X } from 'lucide-react'

interface ModalShellProps {
  titleId: string
  title: string
  onClose: () => void
  children: React.ReactNode
}

function ModalShell({ titleId, title, onClose, children }: ModalShellProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      <div className="relative w-full max-w-md rounded-2xl bg-background-secondary p-7 animate-in zoom-in-95 fade-in duration-300">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-4 top-4 text-foreground-muted transition-colors hover:text-foreground"
        >
          <X className="h-5 w-5" />
        </button>
        <h2 id={titleId} className="mb-2 pr-6 font-display text-lg font-bold text-foreground">
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}

interface DiscardDraftModalProps {
  isOpen: boolean
  hasSavedDraft: boolean
  isSubmitting: boolean
  errorMessage: string | null
  onConfirm: () => void
  onClose: () => void
}

export function DiscardDraftModal({ isOpen, hasSavedDraft, isSubmitting, errorMessage, onConfirm, onClose }: DiscardDraftModalProps) {
  if (!isOpen) return null
  return (
    <ModalShell titleId="discard-draft-title" title="Descartar rascunho?" onClose={onClose}>
      <p className="mb-6 text-sm leading-relaxed text-foreground-muted">
        {hasSavedDraft
          ? 'O rascunho salvo e as alterações não salvas serão apagados. Os valores voltam para a versão publicada. Isso não afeta nenhum corredor.'
          : 'As alterações não salvas serão perdidas e os valores voltam para a versão publicada.'}
      </p>
      {errorMessage && <p className="mb-4 text-xs text-red-400">{errorMessage}</p>}
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={onConfirm}
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-1.5 rounded-full bg-red-500 px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-red-600 disabled:opacity-50"
        >
          {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
          Descartar rascunho
        </button>
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-full bg-background-tertiary px-4 py-2.5 text-sm font-bold text-foreground transition-all hover:bg-background-tertiary/80"
        >
          Cancelar
        </button>
      </div>
    </ModalShell>
  )
}

interface PublishModalProps {
  isOpen: boolean
  nextVersion: number
  isSubmitting: boolean
  errorMessage: string | null
  onConfirm: (nota: string) => void
  onClose: () => void
}

export function PublishModal({ isOpen, nextVersion, isSubmitting, errorMessage, onConfirm, onClose }: PublishModalProps) {
  const [nota, setNota] = useState('')
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    if (isOpen) {
      setNota('')
      setTouched(false)
    }
  }, [isOpen])

  if (!isOpen) return null

  const trimmed = nota.trim()
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!trimmed) return
    onConfirm(trimmed)
  }

  return (
    <ModalShell titleId="publish-title" title={`Publicar versão ${nextVersion}?`} onClose={onClose}>
      <div className="mb-5 space-y-2 text-sm leading-relaxed text-foreground-muted">
        <p>
          Só os <strong className="text-foreground">planos novos</strong> passam a usar esta versão. Quem já está com
          plano em andamento continua na versão em que começou até terminar o ciclo.
        </p>
        <p>Depois de publicar, o rascunho é fechado. As versões anteriores ficam na aba Versões.</p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="publish-nota" className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted">
            Nota da versão (obrigatória)
          </label>
          <textarea
            id="publish-nota"
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            onBlur={() => setTouched(true)}
            rows={3}
            placeholder="Ex.: Respostas do Joelson de 05/01: P7 e P8"
            className="w-full resize-y rounded-lg bg-background-tertiary p-3 text-sm text-foreground outline-none ring-1 ring-transparent focus:ring-accent"
          />
          {touched && !trimmed && <p className="text-xs text-red-400">Escreva uma nota para publicar.</p>}
        </div>
        {errorMessage && <p className="text-xs text-red-400">{errorMessage}</p>}
        <div className="flex flex-col gap-3">
          <button
            type="submit"
            disabled={isSubmitting || !trimmed}
            className="flex w-full items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-sm font-bold text-background transition-all hover:opacity-90 disabled:opacity-50"
          >
            {isSubmitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Publicar
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-full bg-background-tertiary px-4 py-2.5 text-sm font-bold text-foreground transition-all hover:bg-background-tertiary/80"
          >
            Cancelar
          </button>
        </div>
      </form>
    </ModalShell>
  )
}
