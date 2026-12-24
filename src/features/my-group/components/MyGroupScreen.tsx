'use client'

import { ArrowLeft, Loader2, Users } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMyGroup } from '../hooks/useMyGroup'
import { GroupCalendar } from './GroupCalendar'

const NIVEL_LABELS: Record<string, string> = {
  inicio: 'Início',
  base: 'Base',
  estruturado: 'Estruturado',
}

export function MyGroupScreen() {
  const router = useRouter()
  const { myGroup, isLoading, isError, isFetching, refetch } = useMyGroup()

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
        <span className="font-display font-bold text-sm text-foreground tracking-tight">Plano de treino</span>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-6">
        <div className="max-w-2xl mx-auto">
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-foreground-muted" />
            </div>
          ) : isError ? (
            <div className="text-center py-12">
              <p className="text-sm text-foreground-muted mb-3">Erro ao carregar seu grupo.</p>
              <button
                onClick={() => refetch()}
                disabled={isFetching}
                className="px-4 py-2 rounded-full bg-accent text-background text-sm font-bold hover:opacity-90 transition-all disabled:opacity-50"
              >
                Tentar novamente
              </button>
            </div>
          ) : !myGroup ? (
            <div className="text-center py-12">
              <Users className="h-8 w-8 mx-auto mb-3 text-foreground-muted" />
              <p className="text-sm text-foreground-muted max-w-xs mx-auto">
                Você ainda não foi classificado em um grupo. Isso acontece automaticamente depois
                que você completa seu perfil de corredor.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="bg-background-secondary border border-border rounded-2xl p-5">
                <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-1">
                  Seu grupo
                </p>
                <p className="text-lg font-display font-bold text-foreground">
                  {NIVEL_LABELS[myGroup.grupo.nivel] ?? myGroup.grupo.nivel} · {myGroup.grupo.distancia}
                </p>
              </div>

              {myGroup.grupo.status === 'aprovado' ? (
                myGroup.grupo.planoDias && myGroup.grupo.planoDias.length > 0 ? (
                  <GroupCalendar semanas={myGroup.grupo.planoDias} />
                ) : (
                  <div className="bg-background-secondary border border-border rounded-2xl p-5">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-3">
                      Plano de treino
                    </p>
                    <p className="text-sm text-foreground whitespace-pre-line">{myGroup.grupo.planoBase}</p>
                  </div>
                )
              ) : (
                <div className="bg-background-secondary border border-border rounded-2xl p-5">
                  <p className="text-sm text-foreground-muted">
                    A Kili ainda está preparando o plano do seu grupo. Volte em breve.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
