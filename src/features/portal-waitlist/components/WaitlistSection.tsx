'use client'

import { STANDBY_SOURCE } from '@/features/waitlist'
import { useWaitlistAdmin } from '../hooks/useWaitlistAdmin'
import { WaitlistTable } from './WaitlistTable'

export function WaitlistSection() {
  const { entries, isLoading } = useWaitlistAdmin()
  const standbyEntries = entries.filter((entry) => entry.source === STANDBY_SOURCE)
  const firstGroupEntries = entries.filter((entry) => entry.source !== STANDBY_SOURCE)

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display font-bold text-lg text-foreground mb-1">Primeiro Pelotão</h2>
        <p className="text-sm text-foreground-muted">
          Inscrições recebidas pela landing page.{' '}
          {!isLoading && (
            <span className="font-semibold text-foreground">
              {firstGroupEntries.length} {firstGroupEntries.length === 1 ? 'inscrição' : 'inscrições'}
            </span>
          )}
        </p>
      </div>

      <WaitlistTable entries={firstGroupEntries} isLoading={isLoading} />

      {standbyEntries.length > 0 && (
        <>
          <h2 className="font-display font-bold text-lg text-foreground pt-4">
            Lista de espera ({standbyEntries.length})
          </h2>
          <WaitlistTable entries={standbyEntries} isLoading={false} />
        </>
      )}
    </section>
  )
}
