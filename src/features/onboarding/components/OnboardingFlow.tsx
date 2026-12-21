'use client'

import { useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { cn } from '@/lib/utils'
import { useOnboarding } from '../hooks/useOnboarding'
import { getTranslations } from '../i18n/translations'
import { WelcomeStep } from './WelcomeStep'
import { QuestionStep, QUESTIONS } from './QuestionStep'
import { ProgressBar } from './ProgressBar'
import { OnboardingNavigation } from './OnboardingNavigation'
import { SuccessScreen } from './SuccessScreen'
import { ONBOARDING_THEME } from '../theme'

// Maps the landing page's `?objetivo=` link param (A1) to a `goal` answer
// key — pre-selects the goal question so the runner doesn't retype what
// they already told the landing page.
const OBJETIVO_PARAM_TO_GOAL_KEY: Record<string, string> = {
  '5k': 'run5k',
  '10k': 'run10k',
  '21k': 'run21k',
  '42k': 'run42k',
}

export function OnboardingFlow() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { isAuthenticated, isLoading: authLoading } = useAuth()
  const {
    currentStep,
    direction,
    answers,
    userName,
    isSubmitting,
    submitError,
    canProceed,
    isLastQuestion,
    totalQuestions,
    goNext,
    goBack,
    setAnswer,
    confirmName,
    showSuccess,
    submitProfile,
  } = useOnboarding()
  const t = getTranslations()

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push('/login')
    }
  }, [authLoading, isAuthenticated, router])

  useEffect(() => {
    if (answers.goal) return
    const objetivo = searchParams.get('objetivo')
    const goalKey = objetivo ? OBJETIVO_PARAM_TO_GOAL_KEY[objetivo] : undefined
    if (goalKey) setAnswer('goal', goalKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  if (authLoading || !isAuthenticated) return null

  if (showSuccess) {
    return <SuccessScreen />
  }

  return (
    <div className="relative min-h-screen bg-[var(--ob-bg)] overflow-hidden" style={ONBOARDING_THEME}>
      <div
        className="pointer-events-none absolute inset-x-0 -top-24 h-[480px] opacity-60 blur-[10px]"
        style={{ background: 'radial-gradient(circle at 50% 20%, var(--ob-green-glow), transparent 65%)' }}
      />

      <div className="relative max-w-lg mx-auto px-6 py-8 lg:px-8 lg:py-12 flex flex-col min-h-screen">
        {/* Header zone */}
        {currentStep === 0 ? (
          <span className="font-display font-bold text-sm text-[var(--ob-text)]">Runmind</span>
        ) : (
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              aria-label={t.navigation.back}
              className={cn(
                'w-9 h-9 rounded-full flex items-center justify-center text-[var(--ob-muted)] transition-colors hover:text-[var(--ob-text)] hover:bg-white/5',
                currentStep === 1 && 'invisible',
              )}
            >
              <ChevronLeft size={20} />
            </button>
            <ProgressBar current={currentStep} total={totalQuestions} />
            <span className="w-9" />
          </div>
        )}

        {/* Content zone - animated */}
        <div className="flex-1 flex flex-col justify-center py-4">
          <div
            key={currentStep}
            className={cn(
              'motion-safe:animate-slide-in-right',
              direction === 'backward' && 'motion-safe:animate-slide-in-left'
            )}
          >
            {currentStep === 0 ? (
              <WelcomeStep name={userName} onConfirm={confirmName} />
            ) : (
              <QuestionStep
                questionIndex={currentStep - 1}
                value={(answers[QUESTIONS[currentStep - 1].key] as string | boolean | number | null) ?? null}
                onChange={setAnswer}
                conditionalValue={currentStep === 3 ? (answers.weeklyKm as string | null) : undefined}
                onConditionalChange={currentStep === 3 ? (v) => setAnswer('weeklyKm', v) : undefined}
                multiValue={currentStep === 7 ? ((answers.otherActivities as string[] | undefined) ?? []) : undefined}
                onMultiChange={currentStep === 7 ? (v) => setAnswer('otherActivities', v) : undefined}
                detailsValue={currentStep === 8 ? ((answers.injuryDetails as string | undefined) ?? '') : undefined}
                onDetailsChange={currentStep === 8 ? (v) => setAnswer('injuryDetails', v) : undefined}
              />
            )}
          </div>
        </div>

        {/* Footer zone - navigation (only on question steps) */}
        {currentStep > 0 && (
          <OnboardingNavigation
            onNext={goNext}
            isLast={isLastQuestion}
            isSubmitting={isSubmitting}
            canProceed={canProceed}
          />
        )}

        {/* Error message */}
        {submitError && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-sm text-red-400 text-center">
            {submitError}
          </div>
        )}
      </div>
    </div>
  )
}
