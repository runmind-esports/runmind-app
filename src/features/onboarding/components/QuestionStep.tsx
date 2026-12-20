'use client'

import { getTranslations } from '../i18n/translations'
import { OptionButton } from './OptionButton'
import { TimeInput } from './TimeInput'
import { GoalIcon, Test3kmIcon } from '../assets'
import { cn } from '@/lib/utils'

interface QuestionConfig {
  key: string
  type: 'single-select' | 'time-input'
  optionKeys?: string[]
}

// FR2 — the Portal do Treinador's automatic classification needs exactly
// two inputs: the goal distance (from `goal`) and the 3km test result
// (from `teste3km`). Every other onboarding question (fitness level,
// weekly running volume, generic pace, training days, other activities,
// injury history, strength training, whether they've raced before) was
// dropped — none of them are consumed by ClassifyUseCase, and the ones
// that fed the old weeklyKmCapacity-based planilha generator are no
// longer this onboarding's target.
export const QUESTIONS: QuestionConfig[] = [
  { key: 'goal', type: 'single-select', optionKeys: ['run5k', 'run10k', 'run21k', 'run42k', 'improve5k', 'improve10k', 'improve21k', 'improve42k'] },
  { key: 'teste3km', type: 'time-input' },
]

const QUESTION_ICONS: Record<string, React.ComponentType<{ className?: string; size?: number }>> = {
  goal: GoalIcon,
  teste3km: Test3kmIcon,
}

export interface QuestionStepProps {
  questionIndex: number
  value: string | boolean | number | null
  onChange: (key: string, value: string | boolean | number | null) => void
}

export function QuestionStep({ questionIndex, value, onChange }: QuestionStepProps) {
  const t = getTranslations()
  const config = QUESTIONS[questionIndex]
  const questionData = t.questions[config.key as keyof typeof t.questions]

  const IconComponent = QUESTION_ICONS[config.key]

  return (
    <div>
      {IconComponent && <IconComponent size={56} className="mb-4 motion-safe:animate-fade-in-up" />}

      <h2 className="text-2xl font-bold font-display leading-[1.2] text-[#14162E]">
        {questionData.question}
      </h2>

      {'hint' in questionData && questionData.hint && (
        <p className="mt-2 text-sm text-[#6B7088]">{questionData.hint}</p>
      )}

      <div className="mt-6" role="radiogroup" aria-label={questionData.question}>
        {config.type === 'single-select' && config.optionKeys && (
          <div className="flex flex-col gap-2">
            {'options' in questionData && (questionData.options as string[]).map((label: string, i: number) => (
              <div
                key={config.optionKeys![i]}
                className={cn('option-stagger-item motion-safe:animate-option-fade-in', `stagger-delay-${i + 1}`)}
              >
                <OptionButton
                  label={label}
                  selected={value === config.optionKeys![i]}
                  onClick={() => onChange(config.key, config.optionKeys![i])}
                />
              </div>
            ))}
          </div>
        )}

        {config.type === 'time-input' && 'skipLabel' in questionData && (
          <TimeInput
            valueSeconds={typeof value === 'number' ? value : null}
            onChange={(totalSeconds) => onChange(config.key, totalSeconds)}
            onSkip={() => onChange(config.key, 0)}
            skipped={value === 0}
            skipLabel={questionData.skipLabel as string}
            minutesLabel={t.options.minutes}
            secondsLabel={t.options.seconds}
          />
        )}
      </div>
    </div>
  )
}
