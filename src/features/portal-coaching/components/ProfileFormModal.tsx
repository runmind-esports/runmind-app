'use client'

import { useState, FormEvent, useEffect } from 'react'
import { Loader2, X } from 'lucide-react'
import type { CoachingProfile } from '../types/coaching.types'

export interface ProfileFormValues {
  slug: string
  name: string
  description: string
}

interface ProfileFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  profile?: CoachingProfile | null
  isSubmitting: boolean
  formError: string | null
  onSubmit: (values: ProfileFormValues) => void
  onClose: () => void
}

const SLUG_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

export function ProfileFormModal({
  isOpen,
  mode,
  profile,
  isSubmitting,
  formError,
  onSubmit,
  onClose,
}: ProfileFormModalProps) {
  const [slug, setSlug] = useState('')
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (isOpen) {
      setSlug(profile?.slug ?? '')
      setName(profile?.name ?? '')
      setDescription(profile?.description ?? '')
    }
  }, [isOpen, profile])

  if (!isOpen) return null

  const slugInvalid = mode === 'create' && slug.length > 0 && !SLUG_PATTERN.test(slug)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (slugInvalid) return
    onSubmit({ slug: slug.trim(), name: name.trim(), description: description.trim() })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-6 overflow-y-auto">
      <div className="relative mx-4 w-full max-w-md bg-background-secondary rounded-2xl border border-border animate-in zoom-in-95 fade-in duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display font-bold text-lg text-foreground">
            {mode === 'create' ? 'Novo perfil' : 'Editar perfil'}
          </h2>
          <button onClick={onClose} className="text-foreground-muted hover:text-foreground transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          {formError && (
            <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          {mode === 'create' && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">
                Identificador (slug)
              </label>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                required
                placeholder="ex: trail-iniciante"
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground font-mono outline-none focus:border-accent"
              />
              {slugInvalid && (
                <p className="text-xs text-red-500">Use só letras minúsculas, números e hífen.</p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Nome</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder="Ex: Trail iniciante"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Descrição</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Quem se encaixa nesse perfil?"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent resize-y"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting || slugInvalid}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {mode === 'create' ? 'Criar perfil' : 'Salvar alterações'}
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
