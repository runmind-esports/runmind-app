'use client'

import { useState, FormEvent, useEffect } from 'react'
import { Loader2, X } from 'lucide-react'
import type { Rule, RuleInput } from '../types/coaching.types'

interface RuleModalProps {
  isOpen: boolean
  title: string
  rule?: Rule | null
  isSubmitting: boolean
  onSubmit: (input: RuleInput) => void
  onClose: () => void
}

export function RuleModal({ isOpen, title, rule, isSubmitting, onSubmit, onClose }: RuleModalProps) {
  const [ruleTitle, setRuleTitle] = useState('')
  const [when, setWhen] = useState('')
  const [what, setWhat] = useState('')
  const [exceptions, setExceptions] = useState('')

  useEffect(() => {
    if (isOpen) {
      setRuleTitle(rule?.title ?? '')
      setWhen(rule?.when ?? '')
      setWhat(rule?.what ?? '')
      setExceptions(rule?.exceptions ?? '')
    }
  }, [isOpen, rule])

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit({
      title: ruleTitle.trim(),
      when: when.trim(),
      what: what.trim(),
      exceptions: exceptions.trim() || undefined,
      example: rule?.example,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-6 overflow-y-auto">
      <div className="relative mx-4 w-full max-w-lg bg-background-secondary rounded-2xl border border-border animate-in zoom-in-95 fade-in duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display font-bold text-lg text-foreground">{title}</h2>
          <button onClick={onClose} className="text-foreground-muted hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Título da orientação</label>
            <input
              value={ruleTitle}
              onChange={(e) => setRuleTitle(e.target.value)}
              required
              placeholder="Ex: Cuidado com o joelho direito"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Quando se aplica</label>
            <textarea
              value={when}
              onChange={(e) => setWhen(e.target.value)}
              rows={2}
              placeholder="Que sinal no histórico ou na conversa ativa essa regra?"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">O que fazer e por quê</label>
            <textarea
              value={what}
              onChange={(e) => setWhat(e.target.value)}
              rows={3}
              placeholder="A decisão concreta que a IA deve tomar, e o motivo."
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent resize-y"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Exceções e revisão</label>
            <textarea
              value={exceptions}
              onChange={(e) => setExceptions(e.target.value)}
              rows={2}
              placeholder="Quando isso deve parar e voltar pra você decidir? (opcional)"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent resize-y"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Salvar orientação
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
