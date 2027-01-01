'use client'

import { Loader2 } from 'lucide-react'
import type { WaitlistEntry } from '../types/waitlist-entry.types'

interface WaitlistTableProps {
  entries: WaitlistEntry[]
  isLoading: boolean
}

function formatWhatsapp(digits: string): string {
  if (digits.length !== 11) return digits
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function WaitlistTable({ entries, isLoading }: WaitlistTableProps) {
  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center text-foreground-muted text-sm gap-2">
        <Loader2 className="w-4 h-4 animate-spin" />
        Carregando inscrições...
      </div>
    )
  }

  if (entries.length === 0) {
    return (
      <div className="p-8 text-center text-foreground-muted text-sm">
        Nenhuma inscrição no primeiro pelotão ainda.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-background-secondary text-left text-xs text-foreground-muted">
            <th className="px-4 py-3 font-semibold">Nome</th>
            <th className="px-4 py-3 font-semibold">E-mail</th>
            <th className="px-4 py-3 font-semibold">WhatsApp</th>
            <th className="px-4 py-3 font-semibold">Instagram</th>
            <th className="px-4 py-3 font-semibold">Código</th>
            <th className="px-4 py-3 font-semibold">Inscrito em</th>
            <th className="px-4 py-3 font-semibold">Conta criada</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id} className="border-b border-border last:border-0">
              <td className="px-4 py-3 font-bold text-foreground">{entry.fullName}</td>
              <td className="px-4 py-3 text-foreground-muted">{entry.email}</td>
              <td className="px-4 py-3 text-foreground-muted">{formatWhatsapp(entry.whatsapp)}</td>
              <td className="px-4 py-3 text-foreground-muted">{entry.instagram}</td>
              <td className="px-4 py-3">
                <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-bold font-mono bg-accent/10 text-accent">
                  {entry.inviteCode}
                </span>
              </td>
              <td className="px-4 py-3 text-foreground-muted">
                {new Date(entry.createdAt).toLocaleString('pt-BR')}
              </td>
              <td className="px-4 py-3 text-foreground-muted">
                {entry.claimedAt ? (
                  new Date(entry.claimedAt).toLocaleString('pt-BR')
                ) : (
                  <span className="text-foreground-muted/70">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
