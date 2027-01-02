'use client'

import { useEffect, useState } from 'react'
import { Check, Loader2 } from 'lucide-react'
import { Shimmer } from '@/components/ui/shimmer'
import { cn } from '@/lib/utils'
import { usePendingQuestions } from '../hooks/useMethod'
import { apiErrorMessage, formatDateTime } from '../utils/format'
import type { ParamSpec, PendingQuestion } from '../types/method.types'

const MAX_ANSWER = 2000

interface PendingTabProps {
  specs: ParamSpec[]
  onOpenParam: (key: string) => void
}

// Pending questions P1–P15 — open questions for the trainer. Answering records
// the answer only; params change through the draft + publish flow.
export function PendingTab({ specs, onOpenParam }: PendingTabProps) {
  const { pendingQuestions, isLoading, isError, errorMessage, refetch, answer, answeringCode } = usePendingQuestions()
  const specByKey = new Map(specs.map((s) => [s.key, s]))

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <Shimmer key={i} className="h-36 w-full rounded-2xl" />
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

  if (pendingQuestions.length === 0) {
    return <p className="py-8 text-center text-sm text-foreground-muted">Nenhuma pendência registrada.</p>
  }

  const answeredCount = pendingQuestions.filter((p) => p.answer.trim() !== '').length

  return (
    <div className="space-y-3">
      <p className="text-sm text-foreground-muted">
        {answeredCount} de {pendingQuestions.length} respondidas. A resposta fica registrada aqui; para mudar os parâmetros,
        edite o rascunho e publique.
      </p>
      {pendingQuestions.map((p) => (
        <PendingQuestionCard
          key={p.code}
          pendingQuestion={p}
          specByKey={specByKey}
          isSaving={answeringCode === p.code}
          onSave={(text) => answer({ code: p.code, answer: text })}
          onOpenParam={onOpenParam}
        />
      ))}
    </div>
  )
}

function PendingQuestionCard({
  pendingQuestion,
  specByKey,
  isSaving,
  onSave,
  onOpenParam,
}: {
  pendingQuestion: PendingQuestion
  specByKey: Map<string, ParamSpec>
  isSaving: boolean
  onSave: (answer: string) => Promise<unknown>
  onOpenParam: (key: string) => void
}) {
  const [text, setText] = useState(pendingQuestion.answer)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setText(pendingQuestion.answer)
  }, [pendingQuestion.answer])

  const isDirty = text !== pendingQuestion.answer
  const isAnswered = pendingQuestion.answer.trim() !== ''

  const handleSave = async () => {
    setError(null)
    setSaved(false)
    try {
      await onSave(text.trim())
      setSaved(true)
    } catch (err) {
      console.error('Error answering pending question:', err)
      setError(apiErrorMessage(err, 'Erro ao salvar a resposta. Tente novamente.'))
    }
  }

  return (
    <article id={`pending-question-${pendingQuestion.code}`} className="rounded-2xl bg-background-secondary p-5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className={cn(
            'rounded-full px-2 py-0.5 text-[11px] font-bold',
            isAnswered ? 'bg-accent/10 text-accent' : 'bg-amber-500/15 text-amber-400'
          )}
        >
          {pendingQuestion.code}
        </span>
        <h3 className="font-display text-sm font-bold text-foreground">{pendingQuestion.topic}</h3>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-foreground">{pendingQuestion.question}</p>
      <div className="mt-3 rounded-xl bg-background-tertiary/60 px-3 py-2">
        <p className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted">Regra provisória</p>
        <p className="mt-0.5 text-xs leading-relaxed text-foreground-muted">{pendingQuestion.provisionalRule || '—'}</p>
      </div>

      {pendingQuestion.relatedParams.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted">Parâmetros:</span>
          {pendingQuestion.relatedParams.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onOpenParam(key)}
              className="rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-bold text-accent hover:bg-accent/20"
            >
              {specByKey.get(key)?.label ?? key}
            </button>
          ))}
        </div>
      )}

      <div className="mt-4">
        <label htmlFor={`answer-${pendingQuestion.code}`} className="text-[11px] font-bold uppercase tracking-wide text-foreground-muted">
          Resposta do treinador
        </label>
        <textarea
          id={`answer-${pendingQuestion.code}`}
          value={text}
          maxLength={MAX_ANSWER}
          onChange={(e) => {
            setText(e.target.value)
            setSaved(false)
          }}
          rows={3}
          placeholder="Escreva a resposta..."
          className="mt-1 w-full resize-y rounded-lg bg-background-tertiary p-3 text-sm leading-relaxed text-foreground outline-none ring-1 ring-transparent focus:ring-accent"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] text-foreground-muted">
            {pendingQuestion.answeredAt
              ? `Respondida por ${pendingQuestion.answeredBy ?? '—'} em ${formatDateTime(pendingQuestion.answeredAt)}`
              : 'Ainda sem resposta'}
            {' · '}
            {text.length}/{MAX_ANSWER}
          </p>
          <div className="flex items-center gap-2">
            {saved && !isDirty && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-accent">
                <Check className="h-3.5 w-3.5" /> Salva
              </span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={!isDirty || isSaving}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-background transition-all hover:opacity-90 disabled:opacity-40"
            >
              {isSaving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Salvar resposta
            </button>
          </div>
        </div>
        {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      </div>
    </article>
  )
}
