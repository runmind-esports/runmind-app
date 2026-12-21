'use client'

import { Loader2 } from 'lucide-react'
import type { EventAdmin } from '../types/event-admin.types'

interface EventsTableProps {
  events: EventAdmin[]
  isLoading: boolean
  onEdit: (event: EventAdmin) => void
  onDelete: (event: EventAdmin) => void
  deletingId?: string
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function EventsTable({ events, isLoading, onEdit, onDelete, deletingId }: EventsTableProps) {
  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center text-foreground-muted text-sm gap-2">
        <Loader2 className="w-4 h-4 animate-spin" />
        Carregando eventos...
      </div>
    )
  }

  if (events.length === 0) {
    return (
      <div className="p-8 text-center text-foreground-muted text-sm">
        Nenhum evento cadastrado ainda.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-background-secondary text-left text-xs text-foreground-muted">
            <th className="px-4 py-3 font-semibold">Evento</th>
            <th className="px-4 py-3 font-semibold">Data</th>
            <th className="px-4 py-3 font-semibold">Local</th>
            <th className="px-4 py-3 font-semibold">Distâncias</th>
            <th className="px-4 py-3 font-semibold">Desconto</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold"></th>
          </tr>
        </thead>
        <tbody>
          {events.map((event) => (
            <tr key={event.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={event.coverImageUrl}
                    alt=""
                    className="h-10 w-14 rounded-lg object-cover bg-background-tertiary shrink-0"
                  />
                  <span className="font-bold text-foreground">{event.title}</span>
                </div>
              </td>
              <td className="px-4 py-3 text-foreground-muted whitespace-nowrap">{formatDate(event.eventDate)}</td>
              <td className="px-4 py-3 text-foreground-muted">{event.location}</td>
              <td className="px-4 py-3 text-foreground-muted">{event.distances.join(' · ')}</td>
              <td className="px-4 py-3">
                {event.discountEnabled ? (
                  <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-bold bg-amber-400/15 text-amber-500">
                    {event.discountLabel}
                  </span>
                ) : (
                  <span className="text-foreground-muted">—</span>
                )}
              </td>
              <td className="px-4 py-3">
                <span
                  className={
                    event.active
                      ? 'inline-flex px-2 py-0.5 rounded-full text-xs font-bold bg-accent/10 text-accent'
                      : 'inline-flex px-2 py-0.5 rounded-full text-xs font-bold bg-background-tertiary text-foreground-muted'
                  }
                >
                  {event.active ? 'Publicado' : 'Oculto'}
                </span>
              </td>
              <td className="px-4 py-3 text-right whitespace-nowrap">
                <button
                  onClick={() => onEdit(event)}
                  className="text-xs font-bold text-foreground-muted hover:text-foreground transition-colors mr-3"
                >
                  Editar
                </button>
                <button
                  onClick={() => onDelete(event)}
                  disabled={deletingId === event.id}
                  className="text-xs font-bold text-foreground-muted hover:text-red-500 transition-colors disabled:opacity-50"
                >
                  {deletingId === event.id ? 'Excluindo...' : 'Excluir'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
