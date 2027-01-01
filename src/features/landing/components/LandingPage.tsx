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
import { LoginModal, WaitlistModal } from '@/features/waitlist'

interface LandingPageProps {
  // false on the public production domain, where the page is
  // waitlist-only -- true everywhere else (canary, staging, localhost)
  // so testers can still reach the real app.
  showLogin: boolean
}

export function LandingPage({ showLogin }: LandingPageProps) {
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false)
  const [isLoginOpen, setIsLoginOpen] = useState(false)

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

  const handleOpenWaitlist = () => {
    setIsLoginOpen(false)
    setIsWaitlistOpen(true)
  }

  return (
    <div className="min-h-screen bg-white font-landing text-lg leading-normal text-navy">
      <LandingHeader
        onOpenLogin={showLogin ? () => setIsLoginOpen(true) : undefined}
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

      <WaitlistModal isOpen={isWaitlistOpen} onClose={() => setIsWaitlistOpen(false)} />
      {showLogin && (
        <LoginModal
          isOpen={isLoginOpen}
          onClose={() => setIsLoginOpen(false)}
          onSwitchToWaitlist={handleOpenWaitlist}
        />
      )}
    </div>
  )
}
