'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Loader2, Save, Send, Trash2 } from 'lucide-react'
import { Shimmer } from '@/components/ui/shimmer'
import { cn } from '@/lib/utils'
import { useMethod } from '../hooks/useMethod'
import { formatDateTime } from '../utils/format'
import { cloneParams, sameValue, setChoice } from '../utils/params'
import { ParamsTab } from './ParamsTab'
import { VolumeCapTab } from './VolumeCapTab'
import { ChoicesTab } from './ChoicesTab'
import { TextsTab } from './TextsTab'
import { DEFAULT_INPUT, SimulatorTab } from './SimulatorTab'
import { ExamplesTab } from './ExamplesTab'
import { PendingTab } from './PendingTab'
import { WeekRulesPanel } from './WeekRulesPanel'
import { VersionsTab } from './VersionsTab'
import { DiscardDraftModal, PublishModal } from './DraftModals'
import type { CalculatorInput, CapDistance, Group, MethodResponse, Params } from '../types/method.types'

type TabId = 'params' | 'volumeCaps' | 'choices' | 'texts' | 'simulator' | 'examples' | 'pendingQuestions' | 'weekRules' | 'versions'

const TABS: { id: TabId; label: string }[] = [
  { id: 'params', label: 'Parâmetros' },
  { id: 'volumeCaps', label: 'Teto de volume' },
  { id: 'choices', label: 'Escolhas de estrutura' },
  { id: 'texts', label: 'Textos dos treinos' },
  { id: 'simulator', label: 'Simulador' },
  { id: 'examples', label: 'Exemplos' },
  { id: 'pendingQuestions', label: 'Pendências' },
  { id: 'weekRules', label: 'Ajustes da semana' },
  { id: 'versions', label: 'Versões' },
]

// Which tab a validation field belongs to, so the tab bar can flag it.
function tabForField(field: string, method: MethodResponse): TabId | null {
  const f = field.replace(/^params\./, '')
  if (f.startsWith('values.') || method.specs.some((s) => s.key === f)) return 'params'
  if (f.startsWith('volumeCaps')) return 'volumeCaps'
  if (f.startsWith('choices.') || method.choices.some((c) => c.key === f)) return 'choices'
  if (f.startsWith('texts.') || method.texts.some((t) => t.key === f)) return 'texts'
  return null
}

// MethodPage — "Método" section of the Portal do Treinador: edit the
// calculator params as a local draft, save it (PUT), discard (DELETE) or
// publish it as a new version (POST). Nothing here reaches a runner until
// publish, and even then only new plans use the new version.
export function MethodPage() {
  const m = useMethod()
  const { method } = m
  const [draft, setDraft] = useState<Params | null>(null)
  const [tab, setTab] = useState<TabId>('params')
  const [focusKey, setFocusKey] = useState<string | null>(null)
  const [input, setInput] = useState<CalculatorInput>(DEFAULT_INPUT)
  const [discardOpen, setDiscardOpen] = useState(false)
  const [publishOpen, setPublishOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const baseline = method ? method.draft?.params ?? method.published.params : null

  // Seed the local draft once the method loads.
  useEffect(() => {
    if (method && draft === null) {
      setDraft(cloneParams(method.draft?.params ?? method.published.params))
    }
  }, [method, draft])

  const isDirty = Boolean(draft && baseline && !sameValue(draft, baseline))
  const differsFromPublished = Boolean(draft && method && !sameValue(draft, method.published.params))

  // Warn before leaving with unsaved edits.
  useEffect(() => {
    if (!isDirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 4000)
    return () => clearTimeout(t)
  }, [notice])

  const fieldErrors = m.saveFieldErrors
  const tabsWithErrors = useMemo(() => {
    const set = new Set<TabId>()
    if (!fieldErrors || !method) return set
    for (const key of Object.keys(fieldErrors)) {
      const t = tabForField(key, method)
      if (t) set.add(t)
    }
    return set
  }, [fieldErrors, method])
  const unplacedErrors = useMemo(() => {
    if (!fieldErrors || !method) return []
    return Object.entries(fieldErrors).filter(([key]) => tabForField(key, method) === null)
  }, [fieldErrors, method])

  const update = useCallback((fn: (p: Params) => Params) => {
    setDraft((prev) => (prev ? fn(prev) : prev))
  }, [])

  const handleFocusHandled = useCallback(() => setFocusKey(null), [])

  const handleSave = async () => {
    if (!draft) return
    setNotice(null)
    try {
      const saved = await m.saveDraft(draft)
      setDraft(cloneParams(saved.draft.params))
      setNotice('Rascunho salvo.')
    } catch (err) {
      console.error('Error saving method draft:', err)
    }
  }

  const handleDiscard = async () => {
    if (!method) return
    try {
      if (method.draft) await m.discardDraft()
      setDraft(cloneParams(method.published.params))
      m.resetSave()
      setDiscardOpen(false)
      setNotice('Rascunho descartado.')
    } catch (err) {
      console.error('Error discarding method draft:', err)
    }
  }

  const handlePublish = async (note: string) => {
    try {
      const { published } = await m.publish(note)
      setDraft(cloneParams(published.params))
      setPublishOpen(false)
      setNotice(`Versão ${published.version} publicada.`)
    } catch (err) {
      console.error('Error publishing method:', err)
    }
  }

  if (m.isLoading) {
    return (
      <div className="space-y-4">
        <Shimmer className="h-8 w-48" />
        <Shimmer className="h-20 w-full rounded-2xl" />
        <Shimmer className="h-96 w-full rounded-2xl" />
      </div>
    )
  }

  if (m.isError || !method) {
    return (
      <div>
        <h1 className="mb-4 font-display text-xl font-bold text-foreground">Método</h1>
        <div className="flex items-center justify-between gap-3 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{m.errorMessage ?? 'Erro ao carregar o método. Tente novamente.'}</span>
          <button
            type="button"
            onClick={() => m.refetch()}
            className="shrink-0 rounded-full bg-background-tertiary px-3 py-1.5 text-xs font-bold text-foreground hover:bg-background-tertiary/80"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    )
  }

  if (!draft) return null

  const { published, draft: savedDraft } = method
  const canPublish = Boolean(savedDraft) && !isDirty

  return (
    <div className="space-y-5">
      <div>
        <h1 className="mb-1 font-display text-xl font-bold text-foreground">Método</h1>
        <p className="text-sm text-foreground-muted">
          A calculadora que monta o plano individual de cada corredor. Edite o rascunho, confira no simulador e publique.
        </p>
      </div>

      {/* Draft status + actions */}
      <div className="sticky top-0 z-20 -mx-2 rounded-2xl bg-background-secondary/95 px-5 py-4 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0 space-y-0.5 text-xs text-foreground-muted">
            <p>
              <span className="font-bold text-foreground">Publicada: v{published.version}</span>
              {' · '}
              {published.author || '—'} · {formatDateTime(published.publishedAt ?? published.updatedAt)}
              {published.note ? ` · “${published.note}”` : ''}
            </p>
            <p>
              {savedDraft ? (
                <>
                  <span className="font-bold text-sky-400">Rascunho salvo</span> por {savedDraft.author || '—'} em{' '}
                  {formatDateTime(savedDraft.updatedAt)}
                </>
              ) : (
                'Sem rascunho salvo'
              )}
              {isDirty && <span className="ml-2 font-bold text-amber-400">· Alterações não salvas</span>}
              {!isDirty && !differsFromPublished && savedDraft && <span className="ml-2">· igual à publicada</span>}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                m.resetDiscard()
                setDiscardOpen(true)
              }}
              disabled={!savedDraft && !isDirty}
              className="inline-flex items-center gap-1.5 rounded-full bg-background-tertiary px-4 py-2 text-xs font-bold text-foreground-muted transition-colors hover:text-red-400 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Descartar rascunho
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={!isDirty || m.isSaving}
              className="inline-flex items-center gap-1.5 rounded-full bg-background-tertiary px-4 py-2 text-xs font-bold text-foreground transition-colors hover:bg-background-tertiary/80 disabled:opacity-40"
            >
              {m.isSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Salvar rascunho
            </button>
            <button
              type="button"
              onClick={() => {
                m.resetPublish()
                setPublishOpen(true)
              }}
              disabled={!canPublish}
              title={isDirty ? 'Salve o rascunho antes de publicar' : !savedDraft ? 'Não há rascunho para publicar' : undefined}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-bold text-background transition-all hover:opacity-90 disabled:opacity-40"
            >
              <Send className="h-3.5 w-3.5" />
              Publicar
            </button>
          </div>
        </div>

        {notice && <p className="mt-2 text-xs font-bold text-accent">{notice}</p>}
        {m.saveError && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-400">
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <div>
              <p>{fieldErrors ? 'O rascunho não foi salvo: corrija os campos marcados.' : m.saveError}</p>
              {unplacedErrors.length > 0 && (
                <ul className="mt-1 space-y-0.5">
                  {unplacedErrors.map(([k, msg]) => (
                    <li key={k}>
                      <span className="font-mono">{k}</span>: {msg}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
        {isDirty && !m.saveError && (
          <p className="mt-2 text-[11px] text-foreground-muted">Salve o rascunho para publicar. O simulador e os exemplos já usam as alterações não salvas.</p>
        )}
      </div>

      {/* Tabs */}
      <div className="-mx-1 flex gap-1 overflow-x-auto pb-1" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors',
              tab === t.id ? 'bg-accent/10 text-accent' : 'text-foreground-muted hover:bg-background-tertiary hover:text-foreground'
            )}
          >
            {t.label}
            {tabsWithErrors.has(t.id) && (
              <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-red-500" aria-label="com erros" />
            )}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {tab === 'params' && (
          <ParamsTab
            method={method}
            draft={draft}
            fieldErrors={fieldErrors}
            focusKey={focusKey}
            onFocusHandled={handleFocusHandled}
            onChangeValue={(key, value) => update((p) => ({ ...p, values: { ...p.values, [key]: value } }))}
          />
        )}
        {tab === 'volumeCaps' && (
          <VolumeCapTab
            method={method}
            draft={draft}
            fieldErrors={fieldErrors}
            onChangeCap={(group: Group, distance: CapDistance, value: number) =>
              update((p) => ({
                ...p,
                volumeCaps: { ...p.volumeCaps, [group]: { ...p.volumeCaps?.[group], [distance]: value } },
              }))
            }
          />
        )}
        {tab === 'choices' && (
          <ChoicesTab
            method={method}
            draft={draft}
            fieldErrors={fieldErrors}
            onChangeChoice={(path, value) => update((p) => ({ ...p, choices: setChoice(p.choices, path, value) }))}
          />
        )}
        {tab === 'texts' && (
          <TextsTab
            method={method}
            draft={draft}
            input={input}
            fieldErrors={fieldErrors}
            onChangeText={(key, value) => update((p) => ({ ...p, texts: { ...p.texts, [key]: value } }))}
          />
        )}
        {/* Kept mounted so the last simulation survives tab switches. */}
        <div className={cn(tab !== 'simulator' && 'hidden')}>
          <SimulatorTab draft={draft} input={input} onChangeInput={setInput} />
        </div>
        {tab === 'examples' && <ExamplesTab draft={draft} />}
        {tab === 'pendingQuestions' && (
          <PendingTab
            specs={method.specs}
            onOpenParam={(key) => {
              setTab('params')
              setFocusKey(key)
            }}
          />
        )}
        {tab === 'weekRules' && <WeekRulesPanel rules={method.rules} />}
        {tab === 'versions' && <VersionsTab publishedVersion={published.version} />}
      </div>

      <DiscardDraftModal
        isOpen={discardOpen}
        hasSavedDraft={Boolean(savedDraft)}
        isSubmitting={m.isDiscarding}
        errorMessage={m.discardError}
        onConfirm={handleDiscard}
        onClose={() => setDiscardOpen(false)}
      />
      <PublishModal
        isOpen={publishOpen}
        nextVersion={published.version + 1}
        isSubmitting={m.isPublishing}
        errorMessage={m.publishError}
        onConfirm={handlePublish}
        onClose={() => setPublishOpen(false)}
      />
    </div>
  )
}
