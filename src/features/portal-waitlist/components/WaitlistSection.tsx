'use client'

import { useWaitlistAdmin } from '../hooks/useWaitlistAdmin'
import { WaitlistTable } from './WaitlistTable'

export function WaitlistSection() {
  const { entries, isLoading } = useWaitlistAdmin()

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display font-bold text-lg text-foreground mb-1">Primeiro Pelotão</h2>
        <p className="text-sm text-foreground-muted">
          Inscrições recebidas pela landing page.{' '}
          {!isLoading && (
            <span className="font-semibold text-foreground">
              {entries.length} {entries.length === 1 ? 'inscrição' : 'inscrições'}
            </span>
          )}
        </p>
      </div>

      <WaitlistTable entries={entries} isLoading={isLoading} />
    </section>
  )
}
