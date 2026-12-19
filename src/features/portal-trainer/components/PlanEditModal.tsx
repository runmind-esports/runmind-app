'use client'

import { useState, useEffect, FormEvent } from 'react'
import { Loader2, X } from 'lucide-react'

interface PlanEditModalProps {
  isOpen: boolean
  planoBase: string
  isSubmitting: boolean
  errorMessage?: string | null
  onSubmit: (planoBase: string) => void
  onClose: () => void
}

// PlanEditModal — modal dedicado de edição do plano-base de 12 semanas,
// texto livre por semana (FR3.1/AC1.3.1). Publicar aqui é retroativo e
// imediato para todo o grupo, sem aprovação adicional (FR3.2/FR3.3) — o
// próprio submit já é a publicação, não há um passo de "aprovar" à parte.
// Hand-rolled overlay, matching the pattern already used by RuleModal
// (portal-coaching) rather than a Radix Dialog, which this project does
// not have installed.
export function PlanEditModal({ isOpen, planoBase, isSubmitting, errorMessage, onSubmit, onClose }: PlanEditModalProps) {
  const [text, setText] = useState('')

  useEffect(() => {
    if (isOpen) setText(planoBase)
  }, [isOpen, planoBase])

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit(text)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plan-edit-modal-title"
    >
      <div className="relative mx-4 w-full max-w-2xl bg-background-secondary rounded-2xl border border-border animate-in zoom-in-95 fade-in duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 id="plan-edit-modal-title" className="font-display font-bold text-lg text-foreground">
            Editar plano-base (12 semanas)
          </h2>
          <button onClick={onClose} className="text-foreground-muted hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <p className="text-xs text-foreground-muted">
            Texto livre por semana (markdown ou texto corrido). Publicar aqui substitui o plano em vigor
            imediatamente para todos os corredores já classificados neste grupo — sem histórico de versões.
          </p>

          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={16}
            placeholder={'Semana 1: ...\nSemana 2: ...'}
            className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent resize-y font-mono"
          />

          {errorMessage && <p className="text-xs text-red-400">{errorMessage}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Publicar plano
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
