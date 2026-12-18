'use client'

import { useMemo, useState } from 'react'
import { Loader2, Search } from 'lucide-react'
import { useCoachingAthletes, useCoachingProfiles, useAthleteDetail } from '../hooks/useCoaching'
import { RuleCard } from './RuleCard'
import { RuleModal } from './RuleModal'
import type { Rule, RuleInput } from '../types/coaching.types'

type Mode = 'profiles' | 'athletes'

interface ModalState {
  isOpen: boolean
  mode: 'create' | 'edit'
  rule?: Rule | null
}

const CLOSED_MODAL: ModalState = { isOpen: false, mode: 'create', rule: null }

export function TrainerPortal() {
  const [mode, setMode] = useState<Mode>('athletes')
  const [selectedProfileSlug, setSelectedProfileSlug] = useState<string | null>(null)
  const [selectedAthleteId, setSelectedAthleteId] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState<ModalState>(CLOSED_MODAL)

  const { profiles, isLoading: isLoadingProfiles, createRule, isCreating, updateRule, isUpdating, confirmRule } =
    useCoachingProfiles()
  const { athletes, isLoading: isLoadingAthletes } = useCoachingAthletes()
  const {
    athlete,
    isLoading: isLoadingAthlete,
    createOverride,
    isCreating: isCreatingOverride,
    updateRule: updateOverride,
    confirmRule: confirmOverride,
    setProfile,
  } = useAthleteDetail(selectedAthleteId)

  const activeProfileSlug = selectedProfileSlug ?? profiles[0]?.slug ?? null
  const activeProfile = profiles.find((p) => p.slug === activeProfileSlug) ?? null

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
          <div className="flex-1 px-2 space-y-1 pb-4">
            {profiles.map((p) => (
              <button
                key={p.slug}
                onClick={() => setSelectedProfileSlug(p.slug)}
                className={`w-full flex flex-col gap-1 px-3.5 py-3 rounded-lg text-left transition-colors ${activeProfileSlug === p.slug ? 'bg-accent/10' : 'hover:bg-background-secondary'}`}
              >
                <span className="flex items-center justify-between text-xs font-bold text-foreground">
                  {p.name}
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-background-tertiary text-foreground-muted">
                    {p.rules.length}
                  </span>
                </span>
                <span className="text-[11px] text-foreground-muted leading-snug">{p.description}</span>
              </button>
            ))}
          </div>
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
                      onConfirm={() => confirmRule(r.id)}
                    />
                  ))
                )}
              </div>
            </>
          ) : null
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
    </div>
  )
}
