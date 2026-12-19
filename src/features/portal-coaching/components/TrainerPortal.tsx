'use client'

import { useMemo, useState } from 'react'
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useCoachingAthletes, useCoachingProfiles, useAthleteDetail } from '../hooks/useCoaching'
import { RuleCard } from './RuleCard'
import { RuleModal } from './RuleModal'
import { ProfileFormModal, ProfileFormValues } from './ProfileFormModal'
import { ConfirmModal } from './ConfirmModal'
import { DeleteProfileModal } from './DeleteProfileModal'
import type { CoachingProfile, Rule, RuleInput } from '../types/coaching.types'

type Mode = 'profiles' | 'athletes'

interface ModalState {
  isOpen: boolean
  mode: 'create' | 'edit'
  rule?: Rule | null
}

interface ProfileModalState {
  mode: 'create' | 'edit'
  profile?: CoachingProfile | null
}

const CLOSED_MODAL: ModalState = { isOpen: false, mode: 'create', rule: null }

export function TrainerPortal() {
  const [mode, setMode] = useState<Mode>('athletes')
  const [selectedProfileSlug, setSelectedProfileSlug] = useState<string | null>(null)
  const [selectedAthleteId, setSelectedAthleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<ModalState>(CLOSED_MODAL)
  const [profileModal, setProfileModal] = useState<ProfileModalState | null>(null)
  const [profileToDelete, setProfileToDelete] = useState<CoachingProfile | null>(null)
  const [ruleToDelete, setRuleToDelete] = useState<Rule | null>(null)

  const {
    profiles,
    isLoading: isLoadingProfiles,
    createRule,
    isCreating,
    updateRule,
    isUpdating,
    deleteRule,
    isDeletingRule,
    confirmRule,
    createProfile,
    isCreatingProfile,
    updateProfile,
    isUpdatingProfile,
    profileFormError,
    clearProfileFormError,
    deleteProfile,
    isDeletingProfile,
    deleteProfileError,
    reassignAndDeleteProfile,
    isReassigningAndDeleting,
    reassignAndDeleteError,
  } = useCoachingProfiles()
  const { athletes, isLoading: isLoadingAthletes } = useCoachingAthletes()
  const {
    athlete,
    isLoading: isLoadingAthlete,
    createOverride,
    isCreating: isCreatingOverride,
    updateRule: updateOverride,
    deleteRule: deleteOverride,
    isDeletingRule: isDeletingOverride,
    confirmRule: confirmOverride,
    setProfile,
  } = useAthleteDetail(selectedAthleteId)

  const activeProfileSlug = selectedProfileSlug ?? profiles[0]?.slug ?? null
  const activeProfile = profiles.find((p) => p.slug === activeProfileSlug) ?? null

  const affectedAthletes = useMemo(
    () => (profileToDelete ? athletes.filter((a) => a.profileSlug === profileToDelete.slug) : []),
    [athletes, profileToDelete]
  )
  const otherProfiles = useMemo(
    () => profiles.filter((p) => p.slug !== profileToDelete?.slug),
    [profiles, profileToDelete]
  )

  const filteredAthletes = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return athletes
    return athletes.filter((a) => a.name.toLowerCase().includes(q))
  }, [athletes, search])

  const closeModal = () => setModal(CLOSED_MODAL)

  const handleSubmitRule = (input: RuleInput) => {
    if (modal.mode === 'edit' && modal.rule) {
      if (mode === 'profiles') {
        updateRule({ id: modal.rule.id, input }, { onSuccess: closeModal })
      } else {
        updateOverride({ id: modal.rule.id, input }, { onSuccess: closeModal })
      }
      return
    }
    if (mode === 'profiles' && activeProfileSlug) {
      createRule({ slug: activeProfileSlug, input }, { onSuccess: closeModal })
    } else if (mode === 'athletes' && selectedAthleteId) {
      createOverride(input, { onSuccess: closeModal })
    }
  }

  const closeProfileModal = () => {
    clearProfileFormError()
    setProfileModal(null)
  }

  const handleSubmitProfile = (values: ProfileFormValues) => {
    if (profileModal?.mode === 'edit' && profileModal.profile) {
      updateProfile(
        { slug: profileModal.profile.slug, input: { name: values.name, description: values.description } },
        { onSuccess: () => setProfileModal(null) }
      )
    } else {
      createProfile(
        { slug: values.slug, input: { name: values.name, description: values.description } },
        {
          onSuccess: (newProfile) => {
            setProfileModal(null)
            setSelectedProfileSlug(newProfile.slug)
          },
        }
      )
    }
  }

  const handleConfirmDeleteProfile = () => {
    if (!profileToDelete) return
    deleteProfile(profileToDelete.slug, {
      onSuccess: () => {
        if (activeProfileSlug === profileToDelete.slug) setSelectedProfileSlug(null)
        setProfileToDelete(null)
      },
    })
  }

  const handleReassignAndDeleteProfile = (targetSlug: string) => {
    if (!profileToDelete) return
    reassignAndDeleteProfile(
      { slug: profileToDelete.slug, athleteIds: affectedAthletes.map((a) => a.userId), targetSlug },
      {
        onSuccess: () => {
          if (activeProfileSlug === profileToDelete.slug) setSelectedProfileSlug(null)
          setProfileToDelete(null)
        },
      }
    )
  }

  const handleConfirmDeleteRule = () => {
    if (!ruleToDelete) return
    if (mode === 'profiles') {
      deleteRule(ruleToDelete.id, { onSuccess: () => setRuleToDelete(null) })
    } else {
      deleteOverride(ruleToDelete.id, { onSuccess: () => setRuleToDelete(null) })
    }
  }

  return (
    <div className="flex min-h-screen bg-background">
      {/* Rail */}
      <aside className="w-72 shrink-0 border-r border-border flex flex-col h-screen sticky top-0 overflow-y-auto">
        <div className="px-5 py-5">
          <h1 className="font-display font-bold text-sm text-foreground">Portal RunMind</h1>
          <p className="text-xs text-foreground-muted">Orientações do treinador</p>
        </div>

        <div className="px-4 mb-3">
          <div className="flex gap-1 bg-background-secondary p-1 rounded-lg">
            <button
              onClick={() => setMode('athletes')}
              className={`flex-1 text-xs font-bold py-1.5 rounded-md transition-colors ${mode === 'athletes' ? 'bg-background text-foreground' : 'text-foreground-muted'}`}
            >
              Atletas
            </button>
            <button
              onClick={() => setMode('profiles')}
              className={`flex-1 text-xs font-bold py-1.5 rounded-md transition-colors ${mode === 'profiles' ? 'bg-background text-foreground' : 'text-foreground-muted'}`}
            >
              Perfis
            </button>
          </div>
        </div>

        {mode === 'athletes' ? (
          <>
            <div className="px-4 mb-2">
              <div className="flex items-center gap-2 bg-background-secondary border border-border rounded-lg px-3 py-2">
                <Search className="w-3.5 h-3.5 text-foreground-muted shrink-0" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar atleta..."
                  className="w-full bg-transparent text-xs text-foreground outline-none placeholder:text-foreground-muted"
                />
              </div>
            </div>
            <div className="flex-1 px-2 space-y-0.5 pb-4">
              {isLoadingAthletes ? (
                <div className="flex items-center justify-center py-8 text-foreground-muted text-xs gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Carregando...
                </div>
              ) : filteredAthletes.length === 0 ? (
                <p className="text-center text-xs text-foreground-muted py-8">Nenhum atleta encontrado</p>
              ) : (
                filteredAthletes.map((a) => (
                  <button
                    key={a.userId}
                    onClick={() => setSelectedAthleteId(a.userId)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${selectedAthleteId === a.userId ? 'bg-accent/10' : 'hover:bg-background-secondary'}`}
                  >
                    <span className="w-7 h-7 rounded-full bg-background-tertiary flex items-center justify-center text-[11px] font-bold text-foreground-muted shrink-0">
                      {a.name.slice(0, 2).toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-foreground truncate">{a.name}</span>
                      <span className="block text-[11px] text-foreground-muted truncate">
                        {a.profileSlug ? profiles.find((p) => p.slug === a.profileSlug)?.name : 'Sem perfil'}
                      </span>
                    </span>
                    {a.overrideCount > 0 && <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 shrink-0" />}
                  </button>
                ))
              )}
            </div>
          </>
        ) : (
          <>
            <div className="px-4 mb-2">
              <button
                onClick={() => setProfileModal({ mode: 'create' })}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-background-secondary border border-border text-xs font-bold text-foreground hover:bg-background-tertiary transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Novo perfil
              </button>
            </div>
            <div className="flex-1 px-2 space-y-1 pb-4">
              {profiles.map((p) => (
                <div
                  key={p.slug}
                  className={`group w-full flex items-start rounded-lg transition-colors ${activeProfileSlug === p.slug ? 'bg-accent/10' : 'hover:bg-background-secondary'}`}
                >
                  <button
                    onClick={() => setSelectedProfileSlug(p.slug)}
                    className="flex-1 min-w-0 flex flex-col gap-1 px-3.5 py-3 text-left"
                  >
                    <span className="flex items-center justify-between gap-2 text-xs font-bold text-foreground">
                      <span className="truncate">{p.name}</span>
                      <span className="shrink-0 text-[11px] font-bold px-2 py-0.5 rounded-full bg-background-tertiary text-foreground-muted">
                        {p.rules.length}
                      </span>
                    </span>
                    <span className="text-[11px] text-foreground-muted leading-snug">{p.description}</span>
                  </button>
                  <div className="flex flex-col gap-1 pt-3 pr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setProfileModal({ mode: 'edit', profile: p })
                      }}
                      className="text-foreground-muted hover:text-foreground transition-colors"
                      title="Editar perfil"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        setProfileToDelete(p)
                      }}
                      className="text-foreground-muted hover:text-red-500 transition-colors"
                      title="Excluir perfil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </aside>

      {/* Main */}
      <main className="flex-1 px-8 py-8 max-w-3xl">
        {mode === 'profiles' ? (
          isLoadingProfiles ? (
            <Loader2 className="w-5 h-5 animate-spin text-foreground-muted" />
          ) : activeProfile ? (
            <>
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-1">{activeProfile.name}</p>
                  <h2 className="font-display font-bold text-xl text-foreground mb-1">Regras gerais deste perfil</h2>
                  <p className="text-sm text-foreground-muted max-w-xl">
                    Essas orientações entram no prompt da Kili sempre que o histórico do corredor cair nesse perfil — antes de qualquer ajuste pessoal de um atleta específico.
                  </p>
                </div>
                <button
                  onClick={() => setModal({ isOpen: true, mode: 'create', rule: null })}
                  className="shrink-0 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold hover:opacity-90 transition-all"
                >
                  + Nova orientação
                </button>
              </div>
              <div className="space-y-3">
                {activeProfile.rules.length === 0 ? (
                  <p className="text-sm text-foreground-muted">Nenhuma regra cadastrada ainda para este perfil.</p>
                ) : (
                  activeProfile.rules.map((r) => (
                    <RuleCard
                      key={r.id}
                      rule={r}
                      onEdit={() => setModal({ isOpen: true, mode: 'edit', rule: r })}
                      onDelete={() => setRuleToDelete(r)}
                      onConfirm={() => confirmRule(r.id)}
                    />
                  ))
                )}
              </div>
            </>
          ) : (
            <p className="text-sm text-foreground-muted">Nenhum perfil cadastrado ainda. Crie um na lista ao lado.</p>
          )
        ) : selectedAthleteId ? (
          isLoadingAthlete || !athlete ? (
            <Loader2 className="w-5 h-5 animate-spin text-foreground-muted" />
          ) : (
            <>
              <div className="flex items-start justify-between gap-4 mb-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted mb-1">
                    {athlete.name} {athlete.goal ? `· ${athlete.goal}` : ''}
                  </p>
                  <h2 className="font-display font-bold text-xl text-foreground mb-1">Ajustes pessoais para este atleta</h2>
                  <p className="text-sm text-foreground-muted max-w-xl">
                    Essas orientações valem só pra ele — entram no prompt além das regras do perfil.
                  </p>
                </div>
                <button
                  onClick={() => setModal({ isOpen: true, mode: 'create', rule: null })}
                  className="shrink-0 px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold hover:opacity-90 transition-all"
                >
                  + Novo ajuste
                </button>
              </div>

              <div className="flex items-center justify-between gap-4 bg-background-secondary border border-border rounded-xl px-4 py-3 mb-5 text-xs">
                <span className="text-foreground-muted font-semibold">Perfil atribuído</span>
                <select
                  value={athlete.profile?.slug ?? ''}
                  onChange={(e) => setProfile(e.target.value)}
                  className="bg-background-tertiary border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground outline-none"
                >
                  <option value="" disabled>
                    Selecionar perfil
                  </option>
                  {profiles.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                {athlete.overrides.length === 0 ? (
                  <p className="text-sm text-foreground-muted">Nenhum ajuste pessoal ainda — esse atleta segue só as regras do perfil.</p>
                ) : (
                  athlete.overrides.map((r) => (
                    <RuleCard
                      key={r.id}
                      rule={r}
                      onEdit={() => setModal({ isOpen: true, mode: 'edit', rule: r })}
                      onDelete={() => setRuleToDelete(r)}
                      onConfirm={() => confirmOverride(r.id)}
                    />
                  ))
                )}
              </div>
            </>
          )
        ) : (
          <p className="text-sm text-foreground-muted">Selecione um atleta na lista ao lado.</p>
        )}
      </main>

      <RuleModal
        isOpen={modal.isOpen}
        title={modal.mode === 'edit' ? 'Editar orientação' : mode === 'profiles' ? 'Nova orientação de perfil' : 'Novo ajuste pessoal'}
        rule={modal.rule}
        isSubmitting={isCreating || isUpdating || isCreatingOverride}
        onSubmit={handleSubmitRule}
        onClose={closeModal}
      />

      <ProfileFormModal
        isOpen={profileModal !== null}
        mode={profileModal?.mode ?? 'create'}
        profile={profileModal?.profile}
        isSubmitting={isCreatingProfile || isUpdatingProfile}
        formError={profileFormError}
        onSubmit={handleSubmitProfile}
        onClose={closeProfileModal}
      />

      <DeleteProfileModal
        isOpen={profileToDelete !== null}
        profile={profileToDelete}
        affectedAthletes={affectedAthletes}
        otherProfiles={otherProfiles}
        isSubmitting={isDeletingProfile || isReassigningAndDeleting}
        errorMessage={deleteProfileError ?? reassignAndDeleteError}
        onConfirmDelete={handleConfirmDeleteProfile}
        onReassignAndDelete={handleReassignAndDeleteProfile}
        onClose={() => setProfileToDelete(null)}
      />

      <ConfirmModal
        isOpen={ruleToDelete !== null}
        title="Excluir orientação?"
        description={
          ruleToDelete ? `A orientação "${ruleToDelete.title}" será removida. Essa ação não pode ser desfeita.` : ''
        }
        confirmLabel="Excluir orientação"
        isSubmitting={isDeletingRule || isDeletingOverride}
        onConfirm={handleConfirmDeleteRule}
        onClose={() => setRuleToDelete(null)}
      />
    </div>
  )
}
