'use client'

import { useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { tokenStorage } from '@/shared/lib/apiClient'
import { onboardingApi } from '../services/onboardingApi'
import type { SaveProfileRequest } from '../types/onboarding.types'
import { GOAL_TO_DISTANCIA } from '../utils/goalToDistancia'
import { MINUTES_UNKNOWN } from '../components/MinutesInput'
import { PLAN_START_NOW } from '../components/PlanStartInput'
import { MIN_AVAILABLE_DAYS, WEEKDAYS, pickTrainingDays, runsPerWeek, sortWeekdays } from '../utils/trainingDays'
// Deep import (not the my-group barrel): my-group already imports from
// onboarding, so going through its index.ts would create a cycle.
import { planApi } from '@/features/my-group/services/planApi'
import type { PlanDataRequest } from '@/features/my-group/types/plan.types'
import { useStrava } from '@/features/strava/hooks/useStrava'

// teste3km is deliberately near the end: it's the one answer that actually
// gates plan generation (ClassifyUseCase needs it), so it should be a final
// commitment before submit rather than buried mid-flow. integrations sits
// right before it — an optional "connect now" option, not its own screen.
// The two method-calculator questions follow it (walkedInTest only when
// the test was done); they're sent with PUT /runner/plan/data.
const QUESTION_KEYS = [
  'goal',
  'fitness',
  'running',
  'raced',
  'days',
  'availableDays',
  'planStart',
  'otherActivities',
  'injury',
  'strength',
  'integrations',
  'teste3km',
  'walkedInTest',
  'longestRun30d',
] as const

type QuestionKey = (typeof QUESTION_KEYS)[number]

function hasTest3km(answers: Answers): boolean {
  return typeof answers.teste3km === 'number' && answers.teste3km > 0
}

function activeQuestionKeys(answers: Answers): QuestionKey[] {
  // Skipped the 3km test ("Ainda não fiz o teste" = 0)? Then asking whether
  // they walked during it makes no sense.
  if (answers.teste3km === 0) return QUESTION_KEYS.filter((k) => k !== 'walkedInTest')
  return [...QUESTION_KEYS]
}

// Calculator data onboarding collects but /training/profile doesn't store.
function mapAnswersToPlanData(answers: Answers): PlanDataRequest {
  const data: PlanDataRequest = {}
  if (hasTest3km(answers) && typeof answers.walkedInTest === 'boolean') {
    data.walkedInTest = answers.walkedInTest
  }
  if (answers.longestRun30d === MINUTES_UNKNOWN) {
    data.longestRun30dMin = null
  } else if (typeof answers.longestRun30d === 'number' && answers.longestRun30d >= 0) {
    data.longestRun30dMin = answers.longestRun30d
  }
  return data
}

type AnswerValue = string | boolean | number | string[] | null
type Answers = Record<string, AnswerValue>


function getInitialUserName(): string {
  const stored = tokenStorage.getUsername()
  if (!stored) return ''
  if (stored.includes('@')) {
    return stored.split('@')[0]
  }
  return stored
}

function mapAnswersToRequest(answers: Answers): SaveProfileRequest {
  const fitnessValue = answers.fitness as number
  let fitnessLevel = 'beginner'
  if (fitnessValue === 3) fitnessLevel = 'intermediate'
  else if (fitnessValue >= 4) fitnessLevel = 'advanced'

  const weeklyKmMap: Record<string, number> = {
    upTo5: 2.5,
    upTo10: 7.5,
    '11to20': 15.5,
    '21to30': 25.5,
    over30: 40.0,
  }
  const weeklyKmCapacity = answers.running === false
    ? 0
    : weeklyKmMap[answers.weeklyKm as string] ?? 0

  const teste3kmSegundos = typeof answers.teste3km === 'number' && answers.teste3km > 0 ? answers.teste3km : 0
  const distanciaObjetivo = GOAL_TO_DISTANCIA[answers.goal as string] ?? ''

  // Free days: all seven until the runner unticks some (the step starts
  // with every day on). The training days are picked inside them.
  const availableDays = Array.isArray(answers.availableDays)
    ? sortWeekdays(answers.availableDays as string[])
    : [...WEEKDAYS]
  const preferredDays = pickTrainingDays(availableDays, runsPerWeek(answers.days))

  const otherActivitiesArr = Array.isArray(answers.otherActivities) ? (answers.otherActivities as string[]) : []
  const otherActivities = otherActivitiesArr.reduce<Record<string, boolean>>((acc, key) => {
    acc[key] = true
    return acc
  }, {})

  const injuriesHistory: Record<string, unknown> = {
    hasInjury: answers.injury === true,
  }
  if (answers.injury === true && typeof answers.injuryDetails === 'string' && answers.injuryDetails.trim()) {
    injuriesHistory.details = (answers.injuryDetails as string).trim()
  }

  return {
    goals: [answers.goal as string],
    fitnessLevel,
    weeklyKmCapacity,
    // No generic pace question anymore — the 3km test result is the real
    // signal and is what FR2's classification reads.
    pace5kSeconds: 0,
    teste3kmSegundos,
    distanciaObjetivo,
    preferredDays,
    availableDays,
    otherActivities,
    injuriesHistory,
    hasRacedBefore: answers.raced as boolean,
    // No training-preference question anymore (dropped per team decision);
    // 'any' keeps the field's backend contract satisfied without biasing it.
    trainingPreference: 'any',
    includeStrengthTraining: answers.strength as boolean,
    ...(typeof answers.planStart === 'string' && answers.planStart !== PLAN_START_NOW
      ? { planStartDate: answers.planStart }
      : {}),
  }
}

export function useOnboarding() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(0)
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward')
  const [answers, setAnswers] = useState<Answers>({})
  const [userName, setUserName] = useState(getInitialUserName)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const strava = useStrava()

  const questionKeys = useMemo(() => activeQuestionKeys(answers), [answers])
  const totalQuestions = questionKeys.length
  const isLastQuestion = currentStep === totalQuestions
  const currentQuestionKey: QuestionKey | null = currentStep > 0 ? questionKeys[currentStep - 1] ?? null : null

  const canProceed = useMemo(() => {
    if (currentStep === 0) {
      return userName.trim().length > 0
    }
    const questionKey = questionKeys[currentStep - 1]
    const answer = answers[questionKey]

    if (questionKey === 'otherActivities' || questionKey === 'integrations' || questionKey === 'planStart') {
      // Multi-select, both optional: zero selections is a valid answer
      // ("nenhuma" / "conecto depois"). planStart defaults to "Agora".
      return true
    }

    if (questionKey === 'availableDays') {
      const days = Array.isArray(answer) ? answer : WEEKDAYS
      return days.length >= MIN_AVAILABLE_DAYS
    }

    if (answer === null || answer === undefined) return false

    if (questionKey === 'running' && answer === true) {
      return answers.weeklyKm !== null && answers.weeklyKm !== undefined
    }

    if (questionKey === 'injury' && answer === true) {
      const details = answers.injuryDetails
      return typeof details === 'string' && details.trim().length > 0
    }

    return true
  }, [currentStep, userName, answers, questionKeys])

  const submitProfile = useCallback(async () => {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const request = mapAnswersToRequest(answers)
      const response = await onboardingApi.saveProfile(request)

      // Calculator-only answers go to the plan after the profile exists.
      // Best effort: a failure here must not block onboarding — the
      // missing-data form on /group asks again.
      const planData = mapAnswersToPlanData(answers)
      if (Object.keys(planData).length > 0) {
        try {
          await planApi.updateData(planData)
        } catch (error) {
          console.error('Error saving plan data:', error)
        }
      }
      return response
    } catch (error) {
      console.error('Error saving profile:', error)
      setSubmitError('Erro ao salvar perfil. Tente novamente.')
      setIsSubmitting(false)
      return undefined
    }
  }, [answers])

  const goNext = useCallback(async () => {
    if (currentStep === totalQuestions) {
      const result = await submitProfile()
      if (!result) return

      // The integrations question only records intent (which app the
      // person wants connected) — it never redirects by itself, so
      // nothing is lost mid-wizard. Now that the whole profile is saved,
      // act on it: connecting is a full-page OAuth redirect, so at most
      // one fires here (the rest stay reachable from Settings/my-group
      // afterward, same "one at a time" tradeoff as the my-group retry
      // flow). Already-connected selections are a no-op by construction.
      const selectedIntegrations = Array.isArray(answers.integrations)
        ? (answers.integrations as string[])
        : []
      if (selectedIntegrations.includes('strava') && !strava.isConnected) {
        strava.connect()
        return
      }

      // teste3km is the only question that actually gates
      // plan generation (ClassifyUseCase needs a real time to resolve a
      // group). Skipped it ("Ainda não fiz o teste" sets it to 0)? There's
      // no plan to build yet, so skip the aha-moment screen entirely and
      // go straight to chat — the "complete seu teste" prompt in
      // my-group picks this up later instead.
      if (hasTest3km(answers)) {
        setShowSuccess(true)
      } else {
        router.push('/chat')
      }
      return
    }
    setDirection('forward')
    setCurrentStep((prev) => Math.min(prev + 1, totalQuestions))
  }, [answers, currentStep, router, strava, submitProfile, totalQuestions])

  const goBack = useCallback(() => {
    if (currentStep === 0) return
    setDirection('backward')
    setCurrentStep((prev) => prev - 1)
  }, [currentStep])

  const setAnswer = useCallback((key: string, value: AnswerValue) => {
    setAnswers((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'running' && value === false) {
        delete next.weeklyKm
      }
      if (key === 'injury' && value === false) {
        delete next.injuryDetails
      }
      return next
    })
  }, [])

  const confirmName = useCallback((name: string) => {
    setUserName(name)
    setDirection('forward')
    setCurrentStep(1)
  }, [])

  return {
    currentStep,
    direction,
    answers,
    userName,
    isSubmitting,
    submitError,
    canProceed,
    isLastQuestion,
    totalQuestions,
    currentQuestionKey,
    goNext,
    goBack,
    setAnswer,
    showSuccess,
    confirmName,
    submitProfile,
  }
}
