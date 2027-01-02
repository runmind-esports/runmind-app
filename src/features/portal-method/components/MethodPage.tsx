'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, Loader2, Save, Send, Trash2 } from 'lucide-react'
import { Shimmer } from '@/components/ui/shimmer'
import { cn } from '@/lib/utils'
import { useMethod } from '../hooks/useMethod'
import { formatDateTime } from '../utils/format'
import { cloneParams, sameValue, setEscolha } from '../utils/params'
import { ParamsTab } from './ParamsTab'
import { VolumeCapTab } from './VolumeCapTab'
import { ChoicesTab } from './ChoicesTab'
import { TextsTab } from './TextsTab'
import { DEFAULT_ENTRADA, SimulatorTab } from './SimulatorTab'
import { ExamplesTab } from './ExamplesTab'
import { PendingTab } from './PendingTab'
import { WeekRulesPanel } from './WeekRulesPanel'
import { VersionsTab } from './VersionsTab'
import { DiscardDraftModal, PublishModal } from './DraftModals'
import type { DistanciaTeto, EntradaSimulacao, Grupo, MetodoResponse, Params } from '../types/method.types'

type TabId = 'parametros' | 'teto' | 'escolhas' | 'textos' | 'simulador' | 'exemplos' | 'pendencias' | 'ajustes' | 'versoes'

const TABS: { id: TabId; label: string }[] = [
  { id: 'parametros', label: 'Parâmetros' },
  { id: 'teto', label: 'Teto de volume' },
  { id: 'escolhas', label: 'Escolhas de estrutura' },
  { id: 'textos', label: 'Textos dos treinos' },
  { id: 'simulador', label: 'Simulador' },
  { id: 'exemplos', label: 'Exemplos' },
  { id: 'pendencias', label: 'Pendências' },
  { id: 'ajustes', label: 'Ajustes da semana' },
  { id: 'versoes', label: 'Versões' },
]

// Which tab a validation field belongs to, so the tab bar can flag it.
function tabForField(field: string, metodo: MetodoResponse): TabId | null {
  const f = field.replace(/^params\./, '')
  if (f.startsWith('valores.') || metodo.specs.some((s) => s.key === f)) return 'parametros'
  if (f.startsWith('tetoVolume')) return 'teto'
  if (f.startsWith('escolhas.') || metodo.escolhas.some((e) => e.chave === f)) return 'escolhas'
  if (f.startsWith('textos.') || metodo.textos.some((t) => t.chave === f)) return 'textos'
  return null
}

// MethodPage — "Método" section of the Portal do Treinador: edit the
// calculator params as a local draft, save it (PUT), discard (DELETE) or
// publish it as a new version (POST). Nothing here reaches a runner until
// publish, and even then only new plans use the new version.
export function MethodPage() {
  const m = useMethod()
  const { metodo } = m
  const [draft, setDraft] = useState<Params | null>(null)
  const [tab, setTab] = useState<TabId>('parametros')
  const [focusKey, setFocusKey] = useState<string | null>(null)
  const [entrada, setEntrada] = useState<EntradaSimulacao>(DEFAULT_ENTRADA)
  const [discardOpen, setDiscardOpen] = useState(false)
  const [publishOpen, setPublishOpen] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const baseline = metodo ? metodo.rascunho?.params ?? metodo.publicada.params : null

  // Seed the local draft once the method loads.
  useEffect(() => {
    if (metodo && draft === null) {
      setDraft(cloneParams(metodo.rascunho?.params ?? metodo.publicada.params))
    }
  }, [metodo, draft])

  const isDirty = Boolean(draft && baseline && !sameValue(draft, baseline))
  const differsFromPublished = Boolean(draft && metodo && !sameValue(draft, metodo.publicada.params))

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
    if (!fieldErrors || !metodo) return set
    for (const key of Object.keys(fieldErrors)) {
      const t = tabForField(key, metodo)
      if (t) set.add(t)
    }
    return set
  }, [fieldErrors, metodo])
  const unplacedErrors = useMemo(() => {
    if (!fieldErrors || !metodo) return []
    return Object.entries(fieldErrors).filter(([key]) => tabForField(key, metodo) === null)
  }, [fieldErrors, metodo])

  const update = useCallback((fn: (p: Params) => Params) => {
    setDraft((prev) => (prev ? fn(prev) : prev))
  }, [])

  const handleFocusHandled = useCallback(() => setFocusKey(null), [])

  const handleSave = async () => {
    if (!draft) return
    setNotice(null)
    try {
      const { rascunho } = await m.saveDraft(draft)
      setDraft(cloneParams(rascunho.params))
      setNotice('Rascunho salvo.')
    } catch (err) {
      console.error('Error saving method draft:', err)
    }
  }

  const handleDiscard = async () => {
    if (!metodo) return
    try {
      if (metodo.rascunho) await m.discardDraft()
      setDraft(cloneParams(metodo.publicada.params))
      m.resetSave()
      setDiscardOpen(false)
      setNotice('Rascunho descartado.')
    } catch (err) {
      console.error('Error discarding method draft:', err)
    }
  }

  const handlePublish = async (nota: string) => {
    try {
      const { publicada } = await m.publish(nota)
      setDraft(cloneParams(publicada.params))
      setPublishOpen(false)
      setNotice(`Versão ${publicada.versao} publicada.`)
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

  if (m.isError || !metodo) {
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

  const canPublish = Boolean(metodo.rascunho) && !isDirty
  const { publicada, rascunho } = metodo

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
              <span className="font-bold text-foreground">Publicada: v{publicada.versao}</span>
              {' · '}
              {publicada.autor || '—'} · {formatDateTime(publicada.publicadaEm)}
              {publicada.nota ? ` · “${publicada.nota}”` : ''}
            </p>
            <p>
              {rascunho ? (
                <>
                  <span className="font-bold text-sky-400">Rascunho salvo</span> por {rascunho.autor || '—'} em{' '}
                  {formatDateTime(rascunho.atualizadoEm)}
                </>
              ) : (
                'Sem rascunho salvo'
              )}
              {isDirty && <span className="ml-2 font-bold text-amber-400">· Alterações não salvas</span>}
              {!isDirty && !differsFromPublished && rascunho && <span className="ml-2">· igual à publicada</span>}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                m.resetDiscard()
                setDiscardOpen(true)
              }}
              disabled={!rascunho && !isDirty}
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
              title={isDirty ? 'Salve o rascunho antes de publicar' : !rascunho ? 'Não há rascunho para publicar' : undefined}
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
        {tab === 'parametros' && (
          <ParamsTab
            metodo={metodo}
            draft={draft}
            fieldErrors={fieldErrors}
            focusKey={focusKey}
            onFocusHandled={handleFocusHandled}
            onChangeValor={(key, value) => update((p) => ({ ...p, valores: { ...p.valores, [key]: value } }))}
          />
        )}
        {tab === 'teto' && (
          <VolumeCapTab
            metodo={metodo}
            draft={draft}
            fieldErrors={fieldErrors}
            onChangeTeto={(grupo: Grupo, dist: DistanciaTeto, value: number) =>
              update((p) => ({
                ...p,
                tetoVolume: { ...p.tetoVolume, [grupo]: { ...p.tetoVolume?.[grupo], [dist]: value } },
              }))
            }
          />
        )}
        {tab === 'escolhas' && (
          <ChoicesTab
            metodo={metodo}
            draft={draft}
            fieldErrors={fieldErrors}
            onChangeEscolha={(path, value) => update((p) => ({ ...p, escolhas: setEscolha(p.escolhas, path, value) }))}
          />
        )}
        {tab === 'textos' && (
          <TextsTab
            metodo={metodo}
            draft={draft}
            entrada={entrada}
            fieldErrors={fieldErrors}
            onChangeTexto={(chave, value) => update((p) => ({ ...p, textos: { ...p.textos, [chave]: value } }))}
          />
        )}
        {/* Kept mounted so the last simulation survives tab switches. */}
        <div className={cn(tab !== 'simulador' && 'hidden')}>
          <SimulatorTab draft={draft} entrada={entrada} onChangeEntrada={setEntrada} />
        </div>
        {tab === 'exemplos' && <ExamplesTab draft={draft} />}
        {tab === 'pendencias' && (
          <PendingTab
            specs={metodo.specs}
            onOpenParam={(key) => {
              setTab('parametros')
              setFocusKey(key)
            }}
          />
        )}
        {tab === 'ajustes' && <WeekRulesPanel regras={metodo.regras} />}
        {tab === 'versoes' && <VersionsTab versaoPublicada={publicada.versao} />}
      </div>

      <DiscardDraftModal
        isOpen={discardOpen}
        hasSavedDraft={Boolean(rascunho)}
        isSubmitting={m.isDiscarding}
        errorMessage={m.discardError}
        onConfirm={handleDiscard}
        onClose={() => setDiscardOpen(false)}
      />
      <PublishModal
        isOpen={publishOpen}
        nextVersion={publicada.versao + 1}
        isSubmitting={m.isPublishing}
        errorMessage={m.publishError}
        onConfirm={handlePublish}
        onClose={() => setPublishOpen(false)}
      />
    </div>
  )
}
