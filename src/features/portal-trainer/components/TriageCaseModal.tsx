'use client'

import { useState, useEffect, FormEvent } from 'react'
import { Loader2, X } from 'lucide-react'
import type { TriageCase, TriageStatus } from '../types/trainer.types'

interface TriageCaseModalProps {
  isOpen: boolean
  triageCase: TriageCase | null
  isSubmitting: boolean
  errorMessage?: string | null
  onSubmit: (input: { status: TriageStatus; laudoUrl: string }) => void
  onClose: () => void
}

const STATUS_OPTIONS: { value: TriageStatus; label: string }[] = [
  { value: 'aguardando_laudo', label: 'Aguardando laudo' },
  { value: 'liberado', label: 'Liberado' },
  { value: 'restrito', label: 'Restrito' },
]

// TriageCaseModal — Tela 3 (mockups.md). FR4.3/AC1.4.3: o disclaimer de
// não responsabilidade clínica fica SEMPRE visível ao abrir o caso,
// `role="note"` para ser lido primeiro pelo leitor de tela
// (interaction-spec.md). FR4.1: campo de laudo + status; FR4.2: sem SLA,
// sem contagem regressiva.
export function TriageCaseModal({ isOpen, triageCase, isSubmitting, errorMessage, onSubmit, onClose }: TriageCaseModalProps) {
  const [status, setStatus] = useState<TriageStatus>('aguardando_laudo')
  const [laudoUrl, setLaudoUrl] = useState('')

  useEffect(() => {
    if (isOpen && triageCase) {
      setStatus(triageCase.status)
      setLaudoUrl(triageCase.laudoUrl ?? '')
    }
  }, [isOpen, triageCase])

  if (!isOpen || !triageCase) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit({ status, laudoUrl: laudoUrl.trim() })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="triage-case-modal-title"
    >
      <div className="relative mx-4 w-full max-w-lg bg-background-secondary rounded-2xl border border-border animate-in zoom-in-95 fade-in duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 id="triage-case-modal-title" className="font-display font-bold text-lg text-foreground">
            Caso de triagem — {triageCase.corredorId}
          </h2>
          <button onClick={onClose} className="text-foreground-muted hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div role="note" className="mx-6 mt-4 px-4 py-3 rounded-lg bg-yellow-500/10 text-yellow-600 text-xs leading-relaxed">
          A Runmind não presta atendimento clínico. Esta triagem organiza sinais reportados pelo corredor para
          decisão do responsável técnico (CREF); não substitui avaliação médica.
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Sinal reportado</label>
            <p className="text-sm text-foreground">{triageCase.sinal}</p>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Laudo médico / liberação</label>
            <input
              value={laudoUrl}
              onChange={(e) => setLaudoUrl(e.target.value)}
              placeholder="URL do laudo anexado (opcional)"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TriageStatus)}
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-foreground-muted">
              Sem SLA formal de resposta — a decisão é best-effort do responsável técnico.
            </p>
          </div>

          {errorMessage && <p className="text-xs text-red-400">{errorMessage}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Salvar
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
            >
              Fechar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
