'use client'

import { Loader2 } from 'lucide-react'
import { useMyGroup, GroupCalendar } from '@/features/my-group'

interface WelcomeScreenProps {
  onSelectPrompt: (prompt: string) => void
}

const suggestions = [
  'Que treino devo fazer hoje?',
  'Mostra meus treinos da semana',
  'Como melhorar meu pace?',
  'Sinto uma dor, o que eu faço?',
  'Posso adiantar o treino de amanhã?',
]

export function WelcomeScreen({ onSelectPrompt }: WelcomeScreenProps) {
  const { myGroup, isLoading } = useMyGroup()

  return (
    <div className="flex flex-1 flex-col px-4 py-6 overflow-y-auto">
      <div className="mx-auto w-full max-w-lg space-y-5">
        {/* Plano da semana atual — mesma visão do /group, nunca o plano completo */}
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-foreground-muted" />
          </div>
        ) : (
          myGroup?.grupo.status === 'aprovado' &&
          myGroup.grupo.planoDias &&
          myGroup.grupo.planoDias.length > 0 && <GroupCalendar semanas={myGroup.grupo.planoDias} />
        )}

        {/* Suggestion prompts — text style */}
        <div className="space-y-2">
          <p className="text-xs font-medium text-foreground-muted uppercase tracking-wider">Sugestões</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((text) => (
              <button
                key={text}
                onClick={() => onSelectPrompt(text)}
                className="rounded-full border border-border px-3.5 py-2 text-xs text-foreground-muted hover:text-foreground hover:border-foreground-muted transition-colors"
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
