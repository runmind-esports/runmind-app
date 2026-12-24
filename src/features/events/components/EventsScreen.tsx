'use client'

import { ArrowLeft, CalendarX, Loader2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useEvents } from '../hooks/useEvents'
import { EventCard } from './EventCard'

export function EventsScreen() {
  const router = useRouter()
  const { events, isLoading, isError, isFetching, refetch } = useEvents()

  return (
    <div className="flex h-dvh flex-col bg-background">
      <header className="flex h-14 shrink-0 items-center border-b border-border bg-background px-4">
        <button
          onClick={() => router.push('/chat')}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center text-foreground-muted hover:text-foreground"
          aria-label="Voltar ao chat"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <span className="font-display font-bold text-sm text-foreground tracking-tight">Eventos</span>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-foreground-muted" />
            </div>
          ) : isError ? (
            <div className="text-center py-12">
              <p className="text-sm text-foreground-muted mb-3">Erro ao carregar os eventos.</p>
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="px-4 py-2 rounded-full bg-accent text-background text-sm font-bold hover:opacity-90 transition-all disabled:opacity-50"
              >
                Tentar novamente
              </button>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-12">
              <CalendarX className="h-8 w-8 mx-auto mb-3 text-foreground-muted" />
              <p className="text-sm text-foreground-muted max-w-xs mx-auto">
                Nenhum evento no momento. Volte em breve!
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {events.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
