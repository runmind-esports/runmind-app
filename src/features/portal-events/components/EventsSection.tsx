'use client'

import { useState } from 'react'
import { useEventsAdmin } from '../hooks/useEventsAdmin'
import { EventsTable } from './EventsTable'
import { EventFormModal } from './EventFormModal'
import type { EventAdmin } from '../types/event-admin.types'

export function EventsSection() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingEvent, setEditingEvent] = useState<EventAdmin | null>(null)
  const { events, isLoading, create, isCreating, update, isUpdating, formError, clearFormError, remove, removingId } =
    useEventsAdmin()

  const openCreate = () => {
    setEditingEvent(null)
    setIsModalOpen(true)
  }

  const openEdit = (event: EventAdmin) => {
    setEditingEvent(event)
    setIsModalOpen(true)
  }

  const handleClose = () => {
    setIsModalOpen(false)
    clearFormError()
  }

  const handleDelete = (event: EventAdmin) => {
    if (window.confirm(`Excluir o evento "${event.title}"? Essa ação não pode ser desfeita.`)) {
      remove(event.id)
    }
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-lg text-foreground mb-1">Eventos</h2>
          <p className="text-sm text-foreground-muted">Corridas e provas exibidas no app do corredor.</p>
        </div>
        <button
          onClick={openCreate}
          className="shrink-0 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold transition-all hover:opacity-90"
        >
          + Novo evento
        </button>
      </div>

      <EventsTable events={events} isLoading={isLoading} onEdit={openEdit} onDelete={handleDelete} deletingId={removingId} />

      <EventFormModal
        isOpen={isModalOpen}
        isSubmitting={editingEvent ? isUpdating : isCreating}
        formError={formError}
        editingEvent={editingEvent}
        onSubmit={(input) => {
          if (editingEvent) {
            update({ id: editingEvent.id, input }, { onSuccess: () => setIsModalOpen(false) })
          } else {
            create(input, { onSuccess: () => setIsModalOpen(false) })
          }
        }}
        onClose={handleClose}
      />
    </section>
  )
}
