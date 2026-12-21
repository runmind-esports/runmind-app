'use client'

import { Calendar, ExternalLink, MapPin, Tag } from 'lucide-react'
import type { EventItem } from '../types/event.types'

interface EventCardProps {
  event: EventItem
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function EventCard({ event }: EventCardProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-background-secondary">
      <div className="relative aspect-[16/9] w-full bg-background-tertiary">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={event.coverImageUrl} alt="" className="h-full w-full object-cover" />
        {event.discountEnabled && (
          <span className="absolute left-3 top-3 flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-background">
            <Tag className="h-3 w-3" />
            {event.discountLabel}
          </span>
        )}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent p-4 pt-12">
          <p className="font-display text-lg font-bold leading-tight text-white">{event.title}</p>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] font-bold text-foreground-muted">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5" />
            {formatDate(event.eventDate)}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {event.location}
          </span>
        </div>

        <p className="text-sm leading-relaxed text-foreground">{event.description}</p>

        <div className="flex flex-wrap gap-1.5">
          {event.distances.map((d) => (
            <span key={d} className="rounded-full bg-background-tertiary px-2.5 py-1 text-[11px] font-bold text-foreground">
              {d}
            </span>
          ))}
        </div>

        {event.discountEnabled && (
          <p className="flex items-center gap-1.5 text-[12px] font-bold text-amber-500">
            <Tag className="h-3.5 w-3.5" />
            {event.discountLabel} na inscrição com a Runmind
          </p>
        )}

        <a
          href={event.registrationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-1.5 rounded-xl bg-accent px-4 py-2.5 text-sm font-bold text-background transition-opacity hover:opacity-90"
        >
          Inscreva-se
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  )
}
