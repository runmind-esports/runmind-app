'use client'

import { useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { tokenStorage } from '@/shared/lib/apiClient'
import { onboardingApi } from '../services/onboardingApi'
import type { SaveProfileRequest } from '../types/onboarding.types'
import { GOAL_TO_DISTANCIA } from '../utils/goalToDistancia'
import { useStrava } from '@/features/strava/hooks/useStrava'
import { useGarmin } from '@/features/garmin/hooks/useGarmin'

// teste3km is deliberately last: it's the one answer that actually gates
// plan generation (ClassifyUseCase needs it), so it should be the final
// commitment before submit rather than buried mid-flow. integrations sits
// right before it — an optional "connect now" option, not its own screen.
const QUESTION_KEYS = [
  'goal',
  'fitness',
  'running',
  'trainingContext',
  'raced',
  'days',
  'otherActivities',
  'injury',
  'strength',
  'integrations',
  'teste3kmIntro',
  'teste3km',
] as const

// Bump whenever the health notice or checkbox text on the 3km intro changes,
// so each stored acceptance points at the exact text the person saw.
export const HEALTH_NOTICE_VERSION = '2026-12-29'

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

  const daysMap: Record<string, string[]> = {
    '2days': ['tuesday', 'thursday'],
    '3days': ['monday', 'wednesday', 'friday'],
    '4days': ['monday', 'tuesday', 'thursday', 'saturday'],
    '5plus': ['monday', 'tuesday', 'wednesday', 'thursday', 'saturday'],
  }
  const preferredDays = daysMap[answers.days as string] ?? []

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

  const trainingContextMap: Record<string, NonNullable<SaveProfileRequest['trainingContext']>> = {
    solo: 'solo',
    assessoria: 'assessoria',
    personalTrainer: 'personal_trainer',
    club: 'club',
  }
  const trainingContext = answers.running === false
    ? 'none'
    : trainingContextMap[answers.trainingContext as string] ?? 'none'
  const assessoriaNome = trainingContext === 'assessoria' && typeof answers.assessoriaNome === 'string'
    ? answers.assessoriaNome.trim()
    : ''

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
    otherActivities,
    injuriesHistory,
    hasRacedBefore: answers.raced as boolean,
    // No training-preference question anymore (dropped per team decision);
    // 'any' keeps the field's backend contract satisfied without biasing it.
    trainingPreference: 'any',
    includeStrengthTraining: answers.strength as boolean,
    trainingContext,
    ...(assessoriaNome ? { assessoriaNome } : {}),
    ...(typeof answers.healthNoticeAcceptedAt === 'string'
      ? { healthNoticeAcceptedAt: answers.healthNoticeAcceptedAt, healthNoticeVersion: HEALTH_NOTICE_VERSION }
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
  const garmin = useGarmin()

  const totalQuestions = QUESTION_KEYS.length
  const isLastQuestion = currentStep === totalQuestions

  const canProceed = useMemo(() => {
    if (currentStep === 0) {
      return userName.trim().length > 0
    }
    const questionKey = QUESTION_KEYS[currentStep - 1]
    const answer = answers[questionKey]

    if (questionKey === 'otherActivities' || questionKey === 'integrations' || questionKey === 'teste3kmIntro') {
      // Multi-select, both optional: zero selections is a valid answer
      // ("nenhuma" / "conecto depois").
      return true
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
  }, [currentStep, userName, answers])

  const submitProfile = useCallback(async (answersToSave: Answers = answers) => {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const request = mapAnswersToRequest(answersToSave)
      const response = await onboardingApi.saveProfile(request)
      return response
    } catch (error) {
      console.error('Error saving profile:', error)
      setSubmitError('Erro ao salvar perfil. Tente novamente.')
      setIsSubmitting(false)
      return undefined
    }
  }, [answers])

  const finish = useCallback(async (finalAnswers: Answers) => {
    const result = await submitProfile(finalAnswers)
    if (!result) return

    // The integrations question only records intent (which app the
    // person wants connected) — it never redirects by itself, so
    // nothing is lost mid-wizard. Now that the whole profile is saved,
    // act on it: connecting is a full-page OAuth redirect, so at most
    // one fires here (the rest stay reachable from Settings/my-group
    // afterward, same "one at a time" tradeoff as the my-group retry
    // flow). Already-connected selections are a no-op by construction.
    const selectedIntegrations = Array.isArray(finalAnswers.integrations)
      ? (finalAnswers.integrations as string[])
      : []
    if (selectedIntegrations.includes('strava') && !strava.isConnected) {
      strava.connect()
      return
    }
    if (selectedIntegrations.includes('garmin') && !garmin.isConnected) {
      garmin.connect()
      return
    }

    // teste3km is the last question and the only one that actually gates
    // plan generation (ClassifyUseCase needs a real time to resolve a
    // group). Skipped it ("Ainda não fiz o teste" / "Vou fazer depois"
    // set it to 0)? There's no plan to build yet, so skip the aha-moment
    // screen entirely and go straight to chat — the "complete seu teste"
    // prompt in my-group picks this up later instead.
    const hasTeste3km = typeof finalAnswers.teste3km === 'number' && finalAnswers.teste3km > 0
    if (hasTeste3km) {
      setShowSuccess(true)
    } else {
      router.push('/chat')
    }
  }, [garmin, router, strava, submitProfile])

  // "Vou fazer depois" on the 3km intro: finish now with no test result.
  const finishWithoutTest = useCallback(async () => {
    const finalAnswers = { ...answers, teste3km: 0 }
    setAnswers(finalAnswers)
    await finish(finalAnswers)
  }, [answers, finish])

  const goNext = useCallback(async () => {
    if (currentStep === totalQuestions) {
      await finish(answers)
      return
    }
    setDirection('forward')
    // trainingContext only applies to people who already run.
    const skipNext = QUESTION_KEYS[currentStep] === 'trainingContext' && answers.running === false
    setCurrentStep((prev) => Math.min(prev + (skipNext ? 2 : 1), totalQuestions))
  }, [answers, currentStep, finish, totalQuestions])

  const goBack = useCallback(() => {
    if (currentStep === 0) return
    setDirection('backward')
    const skipPrev = QUESTION_KEYS[currentStep - 2] === 'trainingContext' && answers.running === false
    setCurrentStep((prev) => prev - (skipPrev ? 2 : 1))
  }, [answers.running, currentStep])

  const setAnswer = useCallback((key: string, value: AnswerValue) => {
    setAnswers((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'running' && value === false) {
        delete next.weeklyKm
        delete next.trainingContext
        delete next.assessoriaNome
      }
      if (key === 'trainingContext' && value !== 'assessoria') {
        delete next.assessoriaNome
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
    goNext,
    goBack,
    setAnswer,
    showSuccess,
    confirmName,
    submitProfile,
    finishWithoutTest,
  }
}
