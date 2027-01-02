'use client'

import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import { useEffect, useState } from 'react'
import {
  AboutSection,
  ClosingSection,
  ConversationSection,
  FaqSection,
  HeroSection,
  HowItWorksSection,
  LandingFooter,
  LandingHeader,
  PlansSection,
  TrainerSection,
} from '@/features/landing'
import { LoginModal, WaitlistModal, useLaunchCountdown } from '@/features/waitlist'

interface LandingPageProps {
  // false on the public production domain, where the page is
  // waitlist-only -- true everywhere else (canary, staging, localhost)
  // so testers can still reach the real app.
  showLogin: boolean
}

export function LandingPage({ showLogin }: LandingPageProps) {
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false)
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  // After the launch the "primeiro pelotão" form is closed: every
  // "Inscreva-se" opens login/sign-up instead, and the waitlist modal is gone.
  const { hasLaunched } = useLaunchCountdown()
  const canLogin = showLogin || hasLaunched

  useEffect(() => {
    // If user is already logged in, redirect to chat
    if (localStorage.getItem('runmind_access_token')) {
      window.location.href = '/chat'
      return
    }
    // ?lista=1 (the app's "Entre para a lista de espera") opens the form.
    if (new URLSearchParams(window.location.search).get('lista') === '1') {
      setIsWaitlistOpen(true)
    }
  }, [])

  // The form may have been opened (?lista=1, or a click) before the clock hit
  // the launch: swap it for login the moment it closes.
  useEffect(() => {
    if (hasLaunched && isWaitlistOpen) {
      setIsWaitlistOpen(false)
      setIsLoginOpen(true)
    }
  }, [hasLaunched, isWaitlistOpen])

  const handleOpenWaitlist = () => {
    if (hasLaunched) {
      setIsWaitlistOpen(false)
      setIsLoginOpen(true)
      return
    }
    setIsLoginOpen(false)
    setIsWaitlistOpen(true)
  }

  return (
    <div className="min-h-screen bg-white font-landing text-lg leading-normal text-navy">
      <LandingHeader
        onOpenLogin={canLogin ? () => setIsLoginOpen(true) : undefined}
        onOpenWaitlist={handleOpenWaitlist}
      />
      <main>
        <HeroSection onOpenWaitlist={handleOpenWaitlist} />
        <TrainerSection />
        <ConversationSection />
        <HowItWorksSection />
        <PlansSection onOpenWaitlist={handleOpenWaitlist} />
        <FaqSection />
        <AboutSection />
        <ClosingSection onOpenWaitlist={handleOpenWaitlist} />
      </main>
      <LandingFooter />

      {!hasLaunched && <WaitlistModal isOpen={isWaitlistOpen} onClose={() => setIsWaitlistOpen(false)} />}
      {canLogin && (
        <LoginModal
          isOpen={isLoginOpen}
          onClose={() => setIsLoginOpen(false)}
          onSwitchToWaitlist={hasLaunched ? undefined : handleOpenWaitlist}
        />
      )}
    </div>
  )
}
