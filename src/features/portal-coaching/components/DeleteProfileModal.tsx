'use client'

import { useState, useEffect } from 'react'
import { Loader2, X } from 'lucide-react'
import type { AthleteSummary, CoachingProfile } from '../types/coaching.types'

interface DeleteProfileModalProps {
  isOpen: boolean
  profile: CoachingProfile | null
  affectedAthletes: AthleteSummary[]
  otherProfiles: CoachingProfile[]
  isSubmitting: boolean
  errorMessage?: string | null
  onConfirmDelete: () => void
  onReassignAndDelete: (targetSlug: string) => void
  onClose: () => void
}

export function DeleteProfileModal({
  isOpen,
  profile,
  affectedAthletes,
  otherProfiles,
  isSubmitting,
  errorMessage,
  onConfirmDelete,
  onReassignAndDelete,
  onClose,
}: DeleteProfileModalProps) {
  const [targetSlug, setTargetSlug] = useState('')

  useEffect(() => {
    if (isOpen) setTargetSlug(otherProfiles[0]?.slug ?? '')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, profile])

  if (!isOpen || !profile) return null

  const hasAffectedAthletes = affectedAthletes.length > 0

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-6 overflow-y-auto">
      <div className="relative mx-4 w-full max-w-md bg-background-secondary rounded-2xl border border-border animate-in zoom-in-95 fade-in duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display font-bold text-lg text-foreground">Excluir perfil</h2>
          <button onClick={onClose} className="text-foreground-muted hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {errorMessage && (
            <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {errorMessage}
            </p>
          )}

          {!hasAffectedAthletes ? (
            <p className="text-sm text-foreground-muted">
              O perfil <span className="font-bold text-foreground">{profile.name}</span> e suas regras gerais serão
              removidos. Essa ação não pode ser desfeita.
            </p>
          ) : (
            <>
              <p className="text-sm text-foreground-muted">
                <span className="font-bold text-foreground">{affectedAthletes.length}</span>{' '}
                {affectedAthletes.length === 1 ? 'atleta está' : 'atletas estão'} neste perfil. Escolha pra onde eles
                vão antes de excluir:
              </p>

              <div className="max-h-32 overflow-y-auto rounded-lg border border-border divide-y divide-border">
                {affectedAthletes.map((a) => (
                  <div key={a.userId} className="px-3 py-2 text-xs text-foreground">
                    <span className="font-semibold">{a.name}</span>{' '}
                    <span className="text-foreground-muted">{a.email}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">
                  Novo perfil para esses atletas
                </label>
                <select
                  value={targetSlug}
                  onChange={(e) => setTargetSlug(e.target.value)}
                  disabled={otherProfiles.length === 0}
                  className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
                >
                  {otherProfiles.length === 0 ? (
                    <option value="">Nenhum outro perfil disponível</option>
                  ) : (
                    otherProfiles.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        {p.name}
                      </option>
                    ))
                  )}
                </select>
              </div>
            </>
          )}

          <div className="flex gap-3 pt-2">
            {hasAffectedAthletes ? (
              <button
                type="button"
                onClick={() => onReassignAndDelete(targetSlug)}
                disabled={isSubmitting || !targetSlug}
                className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-red-500 text-white text-sm font-bold transition-all hover:bg-red-600 disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Reatribuir e excluir
              </button>
            ) : (
              <button
                type="button"
                onClick={onConfirmDelete}
                disabled={isSubmitting}
                className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-red-500 text-white text-sm font-bold transition-all hover:bg-red-600 disabled:opacity-50"
              >
                {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Excluir perfil
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold transition-all hover:bg-background-tertiary/80"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
