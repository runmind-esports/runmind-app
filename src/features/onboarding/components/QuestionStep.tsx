'use client'

import { getTranslations } from '../i18n/translations'
import { OptionButton } from './OptionButton'
import { ScaleInput } from './ScaleInput'
import { YesNoInput } from './YesNoInput'
import { ChipSelect } from './ChipSelect'
import { TextareaInput } from './TextareaInput'
import { TimeInput } from './TimeInput'
import { MinutesInput, MINUTES_UNKNOWN } from './MinutesInput'
import { PlanStartInput } from './PlanStartInput'
import { AvailableDaysInput } from './AvailableDaysInput'
import { runsPerWeek, WEEKDAYS } from '../utils/trainingDays'
import {
  GoalIcon,
  FitnessIcon,
  RunningIcon,
  RacedIcon,
  Test3kmIcon,
  DaysIcon,
  ActivitiesIcon,
  InjuryIcon,
  StrengthIcon,
} from '../assets'
import { cn } from '@/lib/utils'

interface QuestionConfig {
  key: string
  type: 'single-select' | 'scale' | 'yes-no' | 'yes-no-conditional' | 'time-input' | 'minutes-input' | 'available-days' | 'plan-start' | 'multi-select' | 'yes-no-with-details' | 'integrations'
  optionKeys?: string[]
}

export const QUESTIONS: QuestionConfig[] = [
  { key: 'goal', type: 'single-select', optionKeys: ['run5k', 'run10k', 'run21k', 'run42k', 'improve5k', 'improve10k', 'improve21k', 'improve42k'] },
  { key: 'fitness', type: 'scale' },
  { key: 'running', type: 'yes-no-conditional', optionKeys: ['upTo5', 'upTo10', '11to20', '21to30', 'over30'] },
  { key: 'raced', type: 'yes-no' },
  { key: 'days', type: 'single-select', optionKeys: ['2days', '3days', '4days', '5plus'] },
  { key: 'availableDays', type: 'available-days' },
  { key: 'planStart', type: 'plan-start' },
  { key: 'otherActivities', type: 'multi-select', optionKeys: ['cycling', 'swimming', 'gym', 'functional', 'yogaPilates', 'walking', 'trail', 'capoeira', 'soccer', 'other'] },
  { key: 'injury', type: 'yes-no-with-details' },
  { key: 'strength', type: 'yes-no' },
  // Rendered by IntegrationsStep, not this generic component — OnboardingFlow
  // branches on this key before reaching <QuestionStep>. Still listed here
  // so the shared questionIndex→key lookup (QUESTIONS[currentStep-1]) works.
  { key: 'integrations', type: 'integrations' },
  { key: 'teste3km', type: 'time-input' },
  // Method calculator inputs, right after the 3km test. walkedInTest is
  // skipped when the test itself was skipped (see useOnboarding).
  { key: 'walkedInTest', type: 'yes-no' },
  { key: 'longestRun30d', type: 'minutes-input' },
]

const QUESTION_ICONS: Record<string, React.ComponentType<{ className?: string; size?: number }>> = {
  goal: GoalIcon,
  fitness: FitnessIcon,
  running: RunningIcon,
  raced: RacedIcon,
  teste3km: Test3kmIcon,
  days: DaysIcon,
  availableDays: DaysIcon,
  planStart: DaysIcon,
  otherActivities: ActivitiesIcon,
  injury: InjuryIcon,
  strength: StrengthIcon,
  walkedInTest: Test3kmIcon,
  longestRun30d: RunningIcon,
}

export interface QuestionStepProps {
  questionIndex: number
  // Position shown in "Pergunta {n} de {total}" — differs from
  // questionIndex + 1 when a conditional question is skipped.
  stepNumber?: number
  totalSteps?: number
  value: string | boolean | number | null
  onChange: (key: string, value: string | boolean | number | null) => void
  // yes-no-conditional (running question)
  conditionalValue?: string | null
  onConditionalChange?: (value: string | null) => void
  // multi-select
  multiValue?: string[]
  onMultiChange?: (values: string[]) => void
  // available-days: the "Quantos dias por semana" answer
  daysPerWeek?: string | null
  // yes-no-with-details
  detailsValue?: string
  onDetailsChange?: (value: string) => void
}

export function QuestionStep({
  questionIndex,
  stepNumber,
  totalSteps,
  value,
  onChange,
  conditionalValue,
  onConditionalChange,
  multiValue,
  onMultiChange,
  daysPerWeek,
  detailsValue,
  onDetailsChange,
}: QuestionStepProps) {
  const t = getTranslations()
  const config = QUESTIONS[questionIndex]
  const questionData = t.questions[config.key as keyof typeof t.questions]

  const IconComponent = QUESTION_ICONS[config.key]

  return (
    <div className="rounded-[26px] border border-[var(--ob-border)] bg-[var(--ob-card)] backdrop-blur-md p-6">
      <span className="text-[10.5px] font-bold uppercase tracking-[0.06em] text-[var(--ob-muted-dim)]">
        {t.navigation.progress
          .replace('{n}', String(stepNumber ?? questionIndex + 1))
          .replace('{total}', String(totalSteps ?? QUESTIONS.length))}
      </span>

      {IconComponent && (
        <div className="w-14 h-14 rounded-2xl bg-[#F2F3F7] flex items-center justify-center mt-3 mb-4 motion-safe:animate-fade-in-up">
          <IconComponent size={32} />
        </div>
      )}

      <h2 className="text-xl font-bold font-display leading-[1.3] text-[var(--ob-text)] text-balance">
        {questionData.question}
      </h2>

      {'hint' in questionData && questionData.hint && config.type !== 'multi-select' && (
        <p className="mt-2 text-sm text-[var(--ob-muted)]">{questionData.hint}</p>
      )}

      <div className="mt-6" role="radiogroup" aria-label={questionData.question}>
        {config.type === 'single-select' && config.optionKeys && (
          <div className="grid grid-cols-2 gap-2.5">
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

        {config.type === 'scale' && 'labels' in questionData && (
          <ScaleInput
            value={typeof value === 'number' ? value : null}
            onChange={(v) => onChange(config.key, v)}
            labels={questionData.labels as string[]}
          />
        )}

        {config.type === 'yes-no' && (
          <YesNoInput
            value={typeof value === 'boolean' ? value : null}
            onChange={(v) => onChange(config.key, v)}
            yesLabel={t.options.yes}
            noLabel={t.options.no}
          />
        )}

        {config.type === 'yes-no-conditional' && (
          <div>
            <YesNoInput
              value={typeof value === 'boolean' ? value : null}
              onChange={(v) => onChange(config.key, v)}
              yesLabel={t.options.yes}
              noLabel={t.options.no}
            />

            <div
              className={`transition-all duration-200 overflow-hidden ${
                value === true ? 'max-h-[400px] opacity-100 mt-4' : 'max-h-0 opacity-0'
              }`}
            >
              {'options' in questionData && (
                <div className="grid grid-cols-2 gap-2.5">
                  {(questionData.options as string[]).map((label: string, i: number) => (
                    <div
                      key={config.optionKeys![i]}
                      className={cn('option-stagger-item motion-safe:animate-option-fade-in', `stagger-delay-${i + 1}`)}
                    >
                      <OptionButton
                        label={label}
                        selected={conditionalValue === config.optionKeys![i]}
                        onClick={() => onConditionalChange?.(config.optionKeys![i])}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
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

        {config.type === 'minutes-input' && 'skipLabel' in questionData && (
          <MinutesInput
            value={typeof value === 'number' ? value : null}
            onChange={(minutes) => onChange(config.key, minutes)}
            onUnknown={() => onChange(config.key, MINUTES_UNKNOWN)}
            unknownLabel={questionData.skipLabel as string}
            minutesLabel={t.options.minutes}
          />
        )}

        {config.type === 'available-days' && 'dayNames' in questionData && (
          <AvailableDaysInput
            value={multiValue ?? [...WEEKDAYS]}
            onChange={(days) => onMultiChange?.(days)}
            runsPerWeek={runsPerWeek(daysPerWeek)}
            dayNames={questionData.dayNames as string[]}
            countLabel={questionData.count as string}
            minLabel={questionData.min as string}
          />
        )}

        {config.type === 'plan-start' && 'nowLabel' in questionData && (
          <PlanStartInput
            value={typeof value === 'string' ? value : null}
            onChange={(v) => onChange(config.key, v)}
            nowLabel={questionData.nowLabel as string}
            pickLabel={questionData.pickLabel as string}
            pickHint={questionData.pickHint as string}
            startsOnLabel={questionData.startsOn as string}
            note={questionData.note as string}
            locale={t.locale}
          />
        )}

        {config.type === 'multi-select' && config.optionKeys && (
          <div className="flex flex-col gap-3">
            {'hint' in questionData && (
              <p className="text-sm text-[var(--ob-muted)]">{questionData.hint}</p>
            )}
            {'options' in questionData && (
              <ChipSelect
                options={(questionData.options as string[]).map((label, i) => ({
                  key: config.optionKeys![i],
                  label,
                }))}
                value={multiValue ?? []}
                onChange={(arr) => onMultiChange?.(arr)}
                multi
              />
            )}
          </div>
        )}

        {config.type === 'yes-no-with-details' && (
          <div>
            <YesNoInput
              value={typeof value === 'boolean' ? value : null}
              onChange={(v) => onChange(config.key, v)}
              yesLabel={t.options.yes}
              noLabel={t.options.no}
            />

            <div
              className={`transition-all duration-300 overflow-hidden ${
                value === true ? 'max-h-[400px] opacity-100 mt-4' : 'max-h-0 opacity-0'
              }`}
            >
              {'detailsLabel' in questionData && (
                <TextareaInput
                  label={questionData.detailsLabel as string}
                  placeholder={'detailsPlaceholder' in questionData ? (questionData.detailsPlaceholder as string) : ''}
                  value={detailsValue ?? ''}
                  onChange={(v) => onDetailsChange?.(v)}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
