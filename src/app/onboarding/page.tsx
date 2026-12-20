'use client'

import { Suspense } from 'react'
import { OnboardingFlow } from '@/features/onboarding'

export default function OnboardingPage() {
  return (
    <Suspense fallback={null}>
      <OnboardingFlow />
    </Suspense>
  )
}
