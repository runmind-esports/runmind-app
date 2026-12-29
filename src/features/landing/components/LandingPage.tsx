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
import { LoginModal, WaitlistModal, useFirstGroupStatus } from '@/features/waitlist'

interface LandingPageProps {
  // false on the public production domain, where the page is
  // waitlist-only -- true everywhere else (canary, staging, localhost)
  // so testers can still reach the real app.
  showLogin: boolean
}

export function LandingPage({ showLogin }: LandingPageProps) {
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false)
  const [isLoginOpen, setIsLoginOpen] = useState(false)
  const { isFull, markFull } = useFirstGroupStatus()

  useEffect(() => {
    // If user is already logged in, redirect to chat
    if (localStorage.getItem('runmind_access_token')) {
      window.location.href = '/chat'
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
        isFull={isFull}
      />
      <main>
        <HeroSection onOpenWaitlist={handleOpenWaitlist} isFull={isFull} />
        <TrainerSection />
        <ConversationSection />
        <HowItWorksSection />
        <PlansSection onOpenWaitlist={handleOpenWaitlist} isFull={isFull} />
        <FaqSection isFull={isFull} />
        <AboutSection />
        <ClosingSection onOpenWaitlist={handleOpenWaitlist} isFull={isFull} />
      </main>
      <LandingFooter />

      <WaitlistModal
        isOpen={isWaitlistOpen}
        onClose={() => setIsWaitlistOpen(false)}
        isFull={isFull}
        onFull={markFull}
      />
      {showLogin && (
        <LoginModal
          isOpen={isLoginOpen}
          onClose={() => setIsLoginOpen(false)}
          onSwitchToWaitlist={handleOpenWaitlist}
          isFull={isFull}
        />
      )}
    </div>
  )
}
