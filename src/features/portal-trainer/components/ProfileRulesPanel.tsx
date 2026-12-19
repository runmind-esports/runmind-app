'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useCoachingProfiles, RuleCard, RuleModal } from '@/features/portal-coaching'
import type { Rule, RuleInput } from '@/features/portal-coaching'

interface ProfileRulesPanelProps {
  profileSlug: string
}

interface ModalState {
  isOpen: boolean
  mode: 'create' | 'edit'
  rule?: Rule | null
}

const CLOSED_MODAL: ModalState = { isOpen: false, mode: 'create', rule: null }

// ProfileRulesPanel — the already-built profile/rules editor
// (portal-coaching) embedded inside the Grupo screen (FR1.3/AC1.1.4), not
// in its own nav item. profileSlug is the Grupo's nivel, which maps 1:1
// to CoachingProfile.slug (ADR-001) — the mapping is a plain string
// match done here at the frontend; no backend call is needed to resolve
// it.
export function ProfileRulesPanel({ profileSlug }: ProfileRulesPanelProps) {
  const [modal, setModal] = useState<ModalState>(CLOSED_MODAL)
  const { profiles, isLoading, createRule, isCreating, updateRule, isUpdating, deleteRule } = useCoachingProfiles()

  const profile = profiles.find((p) => p.slug === profileSlug) ?? null

  if (isLoading) {
    return <Loader2 className="w-5 h-5 animate-spin text-foreground-muted" />
  }

  if (!profile) {
    return (
      <p className="text-sm text-foreground-muted">
        Nenhum perfil de coaching encontrado para o nível &quot;{profileSlug}&quot;.
      </p>
    )
  }

  const closeModal = () => setModal(CLOSED_MODAL)

  const handleSubmit = (input: RuleInput) => {
    if (modal.mode === 'edit' && modal.rule) {
      updateRule({ id: modal.rule.id, input }, { onSuccess: closeModal })
      return
    }
    createRule({ slug: profile.slug, input }, { onSuccess: closeModal })
  }

  return (
    <div>
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-1">{profile.name}</p>
          <p className="text-sm text-foreground-muted max-w-xl">{profile.description}</p>
        </div>
        <button
          onClick={() => setModal({ isOpen: true, mode: 'create', rule: null })}
          className="shrink-0 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold hover:opacity-90 transition-all"
        >
          + Nova orientação
        </button>
      </div>

      <div className="space-y-3">
        {profile.rules.length === 0 ? (
          <p className="text-sm text-foreground-muted">Nenhuma regra cadastrada ainda para este perfil.</p>
        ) : (
          profile.rules.map((r) => (
            <RuleCard
              key={r.id}
              rule={r}
              onEdit={() => setModal({ isOpen: true, mode: 'edit', rule: r })}
              onDelete={() => deleteRule(r.id)}
            />
          ))
        )}
      </div>

      <RuleModal
        isOpen={modal.isOpen}
        title={modal.mode === 'edit' ? 'Editar orientação' : 'Nova orientação de perfil'}
        rule={modal.rule}
        isSubmitting={isCreating || isUpdating}
        onSubmit={handleSubmit}
        onClose={closeModal}
      />
    </div>
  )
}
