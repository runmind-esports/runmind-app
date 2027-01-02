'use client'

import { Shimmer } from '@/components/ui/shimmer'
import { useVersions } from '../hooks/useMethod'
import { formatDateTime } from '../utils/format'

interface VersionsTabProps {
  publishedVersion: number
}

export function VersionsTab({ publishedVersion }: VersionsTabProps) {
  const { versions, isLoading, isError, errorMessage, refetch } = useVersions()

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <Shimmer key={i} className="h-14 w-full rounded-xl" />
        ))}
      </div>
    )
  }

  if (isError) {
    return (
      <div className="flex items-center justify-between gap-3 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
        <span>{errorMessage}</span>
        <button
          type="button"
          onClick={() => refetch()}
          className="shrink-0 rounded-full bg-background-tertiary px-3 py-1.5 text-xs font-bold text-foreground"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  if (versions.length === 0) {
    return <p className="py-8 text-center text-sm text-foreground-muted">Nenhuma versão publicada ainda.</p>
  }

  const sorted = [...versions].sort((a, b) => b.version - a.version)

  return (
    <div className="rounded-2xl bg-background-secondary p-5">
      <p className="mb-3 text-xs text-foreground-muted">
        Cada plano fica na versão em que começou. Planos ativos = corredores com plano em andamento naquela versão.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-[11px] font-bold uppercase tracking-wide text-foreground-muted">
              <th scope="col" className="py-2 pr-4">Versão</th>
              <th scope="col" className="py-2 pr-4">Nota</th>
              <th scope="col" className="py-2 pr-4">Autor</th>
              <th scope="col" className="py-2 pr-4">Publicada em</th>
              <th scope="col" className="py-2 text-right">Planos ativos</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((v) => (
              <tr key={v.version} className="border-t border-border/40 align-top">
                <td className="py-3 pr-4 font-semibold text-foreground">
                  v{v.version}
                  {v.version === publishedVersion && (
                    <span className="ml-2 rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-bold text-accent">atual</span>
                  )}
                </td>
                <td className="py-3 pr-4 text-foreground-muted">{v.note || '—'}</td>
                <td className="py-3 pr-4 text-foreground-muted">{v.author || '—'}</td>
                <td className="py-3 pr-4 whitespace-nowrap text-foreground-muted">{formatDateTime(v.publishedAt)}</td>
                <td className="py-3 text-right tabular-nums text-foreground">{v.activePlans}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
