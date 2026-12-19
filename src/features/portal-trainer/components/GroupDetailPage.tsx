'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { ArrowLeft, Loader2, Pencil } from 'lucide-react'
import { Shimmer } from '@/components/ui/shimmer'
import { useGroupDetail } from '../hooks/useGroups'
import { useExceptionsQueue } from '../hooks/useExceptionsQueue'
import { PlanEditModal } from './PlanEditModal'
import { AthleteRow } from './AthleteRow'
import { ProfileRulesPanel } from './ProfileRulesPanel'
import { ExceptionsQueueList } from './ExceptionsQueueList'

const NIVEL_LABELS: Record<string, string> = {
  inicio: 'Início ou retorno',
  base: 'Base consistente',
  estruturado: 'Treino estruturado',
}

type Tab = 'plano' | 'classificacao' | 'casos'

// GroupDetailPage — Tela 2 (mockups.md). Implementa FR1.3, FR3,
// FR3.1-FR3.3 (plano-base + editor de perfis/regras já existente) e lê o
// estado misto de FR2.4/AC1.2.4 via useGroupDetail.
export function GroupDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const groupId = params.id
  const [tab, setTab] = useState<Tab>('plano')
  const [isPlanModalOpen, setPlanModalOpen] = useState(false)

  const { detail, isLoading, isError, errorMessage, refetch, updatePlan, isUpdatingPlan, updatePlanError } =
    useGroupDetail(groupId)
  const { items: exceptionItems, isLoading: isLoadingExceptions } = useExceptionsQueue({ grupoId: groupId })

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Shimmer className="h-6 w-48" />
        <Shimmer className="h-32 w-full" />
      </div>
    )
  }

  if (isError || !detail) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-400">{errorMessage ?? 'Erro ao carregar o grupo.'}</p>
        <button
          onClick={() => refetch()}
          className="px-4 py-2 rounded-full bg-background-tertiary text-foreground text-sm font-bold hover:bg-background-tertiary/80 transition-colors"
        >
          Tentar novamente
        </button>
      </div>
    )
  }

  const { grupo, manual, automatic } = detail

  return (
    <div>
      <button
        onClick={() => router.push('/portal/trainer')}
        className="flex items-center gap-1.5 text-xs font-bold text-foreground-muted hover:text-foreground transition-colors mb-4"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Voltar ao Dashboard
      </button>

      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-1">{grupo.distancia}</p>
          <h1 className="font-display font-bold text-xl text-foreground">{NIVEL_LABELS[grupo.nivel] ?? grupo.nivel}</h1>
        </div>
        <span
          className={
            grupo.status === 'aprovado'
              ? 'px-2.5 py-1 rounded-full text-xs font-bold bg-accent/10 text-accent'
              : 'px-2.5 py-1 rounded-full text-xs font-bold bg-yellow-500/10 text-yellow-500'
          }
        >
          {grupo.status === 'aprovado' ? 'Aprovado' : 'Pendente'}
        </span>
      </div>

      <div className="flex gap-1 bg-background-secondary p-1 rounded-lg mb-6 w-fit">
        {([
          { id: 'plano', label: 'Plano-base' },
          { id: 'classificacao', label: 'Classificação' },
          { id: 'casos', label: 'Casos deste grupo' },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-1.5 rounded-md text-xs font-bold transition-colors ${
              tab === t.id ? 'bg-background text-foreground' : 'text-foreground-muted'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'plano' && (
        <div className="space-y-8">
          <div>
            <div className="flex items-center justify-between gap-4 mb-3">
              <h2 className="font-display font-bold text-sm text-foreground">Plano-base (12 semanas)</h2>
              <button
                onClick={() => setPlanModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-background-secondary border border-border text-xs font-bold text-foreground hover:bg-background-tertiary transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                Editar plano
              </button>
            </div>
            {grupo.planoBase ? (
              <pre className="whitespace-pre-wrap text-sm text-foreground bg-background-secondary border border-border rounded-xl px-4 py-3 font-sans">
                {grupo.planoBase}
              </pre>
            ) : (
              <p className="text-sm text-foreground-muted">Nenhum plano-base publicado ainda para este grupo.</p>
            )}
          </div>

          <div>
            <h2 className="font-display font-bold text-sm text-foreground mb-3">Perfil e regras de método</h2>
            <ProfileRulesPanel profileSlug={grupo.nivel} />
          </div>
        </div>
      )}

      {tab === 'classificacao' && (
        <div className="bg-background-secondary border border-border rounded-2xl overflow-hidden">
          {manual.length === 0 && automatic.length === 0 ? (
            <p className="text-sm text-foreground-muted px-4 py-6 text-center">
              Nenhum corredor classificado neste grupo ainda.
            </p>
          ) : (
            <>
              {automatic.map((c) => (
                <AthleteRow key={`auto-${c.corredorId}`} corredorId={c.corredorId} origem="automatico" metodo={c.metodo} criadoEm={c.criadoEm} />
              ))}
              {manual.map((a) => (
                <AthleteRow key={`manual-${a.id}`} corredorId={a.corredorId} origem="manual" criadoEm={a.criadoEm} />
              ))}
            </>
          )}
        </div>
      )}

      {tab === 'casos' &&
        (isLoadingExceptions ? (
          <Loader2 className="w-5 h-5 animate-spin text-foreground-muted" />
        ) : (
          <ExceptionsQueueList items={exceptionItems} emptyMessage="Nenhuma exceção pendente para este grupo." />
        ))}

      <PlanEditModal
        isOpen={isPlanModalOpen}
        planoBase={grupo.planoBase}
        isSubmitting={isUpdatingPlan}
        errorMessage={updatePlanError}
        onSubmit={(planoBase) => updatePlan(planoBase, { onSuccess: () => setPlanModalOpen(false) })}
        onClose={() => setPlanModalOpen(false)}
      />
    </div>
  )
}
