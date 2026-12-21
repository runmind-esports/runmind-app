'use client'

import { useEffect, useState, FormEvent } from 'react'
import { Loader2, X } from 'lucide-react'
import type { EventAdmin, EventFormInput } from '../types/event-admin.types'

interface EventFormModalProps {
  isOpen: boolean
  isSubmitting: boolean
  formError: string | null
  editingEvent: EventAdmin | null
  onSubmit: (input: EventFormInput) => void
  onClose: () => void
}

// <input type="datetime-local"> wants "YYYY-MM-DDTHH:mm" with no
// timezone — treated as the browser's local time on both ends.
function toDatetimeLocal(iso: string): string {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function fromDatetimeLocal(value: string): string {
  return new Date(value).toISOString()
}

const emptyForm = {
  title: '',
  description: '',
  coverImageUrl: '',
  eventDate: '',
  location: '',
  distances: '',
  registrationUrl: '',
  discountEnabled: false,
  discountLabel: '',
  active: true,
}

export function EventFormModal({ isOpen, isSubmitting, formError, editingEvent, onSubmit, onClose }: EventFormModalProps) {
  const [form, setForm] = useState(emptyForm)

  useEffect(() => {
    if (!isOpen) return
    setForm(
      editingEvent
        ? {
            title: editingEvent.title,
            description: editingEvent.description,
            coverImageUrl: editingEvent.coverImageUrl,
            eventDate: toDatetimeLocal(editingEvent.eventDate),
            location: editingEvent.location,
            distances: editingEvent.distances.join(', '),
            registrationUrl: editingEvent.registrationUrl,
            discountEnabled: editingEvent.discountEnabled,
            discountLabel: editingEvent.discountLabel ?? '',
            active: editingEvent.active,
          }
        : emptyForm
    )
  }, [isOpen, editingEvent])

  if (!isOpen) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      coverImageUrl: form.coverImageUrl.trim(),
      eventDate: fromDatetimeLocal(form.eventDate),
      location: form.location.trim(),
      distances: form.distances
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean),
      registrationUrl: form.registrationUrl.trim(),
      discountEnabled: form.discountEnabled,
      discountLabel: form.discountLabel.trim(),
      active: form.active,
    })
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 backdrop-blur-sm p-6 overflow-y-auto">
      <div className="relative mx-4 w-full max-w-lg bg-background-secondary rounded-2xl border border-border animate-in zoom-in-95 fade-in duration-300">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <h2 className="font-display font-bold text-lg text-foreground">
            {editingEvent ? 'Editar evento' : 'Novo evento'}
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

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Título</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              required
              placeholder="Maratona de São Paulo"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Descrição</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
              rows={3}
              placeholder="A maior maratona da América Latina, pelas ruas da capital paulista."
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent resize-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">URL da imagem de capa</label>
            <input
              value={form.coverImageUrl}
              onChange={(e) => setForm((f) => ({ ...f, coverImageUrl: e.target.value }))}
              required
              type="url"
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Data e hora</label>
              <input
                value={form.eventDate}
                onChange={(e) => setForm((f) => ({ ...f, eventDate: e.target.value }))}
                required
                type="datetime-local"
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">Local</label>
              <input
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                required
                placeholder="São Paulo, SP"
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">
              Distâncias <span className="normal-case font-medium text-foreground-muted/70">(separadas por vírgula)</span>
            </label>
            <input
              value={form.distances}
              onChange={(e) => setForm((f) => ({ ...f, distances: e.target.value }))}
              required
              placeholder="5km, 10km, 21km, 42km"
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wide text-foreground-muted">URL de inscrição</label>
            <input
              value={form.registrationUrl}
              onChange={(e) => setForm((f) => ({ ...f, registrationUrl: e.target.value }))}
              required
              type="url"
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-2 rounded-xl border border-border bg-background-tertiary/50 p-3">
            <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={form.discountEnabled}
                onChange={(e) => setForm((f) => ({ ...f, discountEnabled: e.target.checked }))}
                className="rounded border-border"
              />
              Tem desconto de parceiro?
            </label>
            {form.discountEnabled && (
              <input
                value={form.discountLabel}
                onChange={(e) => setForm((f) => ({ ...f, discountLabel: e.target.value }))}
                required
                placeholder="10% OFF"
                className="w-full px-3 py-2 rounded-lg bg-background-tertiary border border-border text-sm text-foreground outline-none focus:border-accent"
              />
            )}
          </div>

          <label className="flex items-center gap-2 text-sm text-foreground cursor-pointer">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((f) => ({ ...f, active: e.target.checked }))}
              className="rounded border-border"
            />
            Publicado (visível no app do corredor)
          </label>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {editingEvent ? 'Salvar alterações' : 'Criar evento'}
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
