'use client'

import type { Rule } from '../types/coaching.types'

interface RuleCardProps {
  rule: Rule
  onEdit: () => void
  onDelete: () => void
  onConfirm?: () => void
}

export function RuleCard({ rule, onEdit, onDelete, onConfirm }: RuleCardProps) {
  return (
    <div className="bg-background-secondary border border-border rounded-2xl overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
        <span className="font-bold text-sm text-foreground">{rule.title}</span>
        <span
          className={
            rule.status === 'ok'
              ? 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-accent/10 text-accent'
              : 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-yellow-500/10 text-yellow-500'
          }
        >
          {rule.status === 'ok' ? 'Ativa' : 'Revisão pendente'}
        </span>
      </div>
      <div className="px-5 py-4 space-y-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-1">Quando se aplica</p>
          <p className="text-sm text-foreground">{rule.when}</p>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-1">O que fazer e por quê</p>
          <p className="text-sm text-foreground">{rule.what}</p>
        </div>
        {rule.exceptions && (
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-1">Exceções e revisão</p>
            <p className="text-sm text-foreground-muted">{rule.exceptions}</p>
          </div>
        )}
        {rule.example && (rule.example.context || rule.example.without || rule.example.with) && (
          <div className="bg-background-tertiary rounded-lg px-3.5 py-3 space-y-1.5">
            {rule.example.context && (
              <p className="text-xs text-foreground-muted"><span className="font-bold uppercase text-[10px] mr-1.5">Contexto</span>{rule.example.context}</p>
            )}
            {rule.example.without && (
              <p className="text-xs text-foreground-muted"><span className="font-bold uppercase text-[10px] mr-1.5">Sem a regra</span>{rule.example.without}</p>
            )}
            {rule.example.with && (
              <p className="text-xs text-foreground-muted"><span className="font-bold uppercase text-[10px] mr-1.5">Com a regra</span><b className="text-foreground">{rule.example.with}</b></p>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center justify-between px-5 py-3 border-t border-border">
        <span className="text-xs text-foreground-muted">{rule.meta}</span>
        <div className="flex items-center gap-3">
          <button onClick={onEdit} className="text-xs font-bold text-foreground-muted hover:text-foreground transition-colors">
            Editar
          </button>
          <button onClick={onDelete} className="text-xs font-bold text-foreground-muted hover:text-red-500 transition-colors">
            Excluir
          </button>
          {rule.status === 'review' && onConfirm && (
            <button
              onClick={onConfirm}
              className="px-3 py-1.5 rounded-full bg-background-tertiary text-xs font-bold text-foreground hover:bg-background-tertiary/80 transition-colors"
            >
              Confirmar regra
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
