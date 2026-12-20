'use client'

import { useState, useCallback, useMemo } from 'react'
import { tokenStorage } from '@/shared/lib/apiClient'
import { onboardingApi } from '../services/onboardingApi'
import type { SaveProfileRequest } from '../types/onboarding.types'

// FR2 — kept to exactly what ClassifyUseCase consumes: the goal distance
// (`goal`) and the 3km test result (`teste3km`). `hasRacedBefore` isn't
// read anywhere in the classification path, so that question was dropped.
const QUESTION_KEYS = ['goal', 'teste3km'] as const

type AnswerValue = string | boolean | number | string[] | null
type Answers = Record<string, AnswerValue>

// Maps the onboarding goal question's stable answer key to the race
// distance the Portal do Treinador's classification (FR2) groups
// corredores by. Both the "run X" and "improve time at X" goal variants
// share the same target distance.
const GOAL_TO_DISTANCIA: Record<string, string> = {
  run5k: '5km',
  improve5k: '5km',
  run10k: '10km',
  improve10k: '10km',
  run21k: '21km',
  improve21k: '21km',
  run42k: '42km',
  improve42k: '42km',
}

function getInitialUserName(): string {
  const stored = tokenStorage.getUsername()
  if (!stored) return ''
  if (stored.includes('@')) {
    return stored.split('@')[0]
  }
  return stored
}

function mapAnswersToRequest(answers: Answers): SaveProfileRequest {
  const teste3kmSegundos = typeof answers.teste3km === 'number' && answers.teste3km > 0 ? answers.teste3km : 0
  const distanciaObjetivo = GOAL_TO_DISTANCIA[answers.goal as string] ?? ''

  return {
    goals: [answers.goal as string],
    // The legacy weeklyKmCapacity-based planilha generator used to read
    // fitnessLevel/weeklyKmCapacity/pace5kSeconds/preferredDays/
    // otherActivities/injuriesHistory/includeStrengthTraining from this
    // same onboarding — those questions were dropped (FR2 doesn't need
    // them), so neutral defaults go here instead.
    fitnessLevel: '',
    weeklyKmCapacity: 0,
    pace5kSeconds: 0,
    teste3kmSegundos,
    distanciaObjetivo,
    preferredDays: [],
    otherActivities: {},
    injuriesHistory: {},
    hasRacedBefore: false,
    trainingPreference: 'any',
    includeStrengthTraining: false,
  }
}

export function useOnboarding() {
  const [currentStep, setCurrentStep] = useState(0)
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward')
  const [answers, setAnswers] = useState<Answers>({})
  const [userName, setUserName] = useState(getInitialUserName)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [showSuccess, setShowSuccess] = useState(false)

  const totalQuestions = QUESTION_KEYS.length
  const isLastQuestion = currentStep === totalQuestions

  const canProceed = useMemo(() => {
    if (currentStep === 0) {
      return userName.trim().length > 0
    }
    const questionKey = QUESTION_KEYS[currentStep - 1]
    const answer = answers[questionKey]

    return answer !== null && answer !== undefined
  }, [currentStep, userName, answers])

  const submitProfile = useCallback(async () => {
    setIsSubmitting(true)
    setSubmitError(null)
    try {
      const request = mapAnswersToRequest(answers)
      const response = await onboardingApi.saveProfile(request)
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
      if (result) {
        setShowSuccess(true)
      }
      return
    }
    setDirection('forward')
    setCurrentStep((prev) => Math.min(prev + 1, totalQuestions))
  }, [currentStep, submitProfile, totalQuestions])

  const goBack = useCallback(() => {
    if (currentStep === 0) return
    setDirection('backward')
    setCurrentStep((prev) => prev - 1)
  }, [currentStep])

  const setAnswer = useCallback((key: string, value: AnswerValue) => {
    setAnswers((prev) => ({ ...prev, [key]: value }))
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
  }
}
