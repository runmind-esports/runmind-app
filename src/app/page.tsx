'use client'

import '@fontsource/barlow/latin-400.css'
import '@fontsource/barlow/latin-500.css'
import '@fontsource/barlow/latin-600.css'
import '@fontsource/barlow-condensed/latin-700.css'
import { useEffect, useState } from 'react'
import {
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

export default function LandingPage() {
  const [isWaitlistOpen, setIsWaitlistOpen] = useState(false)
  const [isLoginOpen, setIsLoginOpen] = useState(false)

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
      <LandingHeader onOpenLogin={() => setIsLoginOpen(true)} />
      <main>
        <HeroSection onOpenWaitlist={handleOpenWaitlist} />
        <TrainerSection />
        <ConversationSection />
        <HowItWorksSection />
        <PlansSection onOpenWaitlist={handleOpenWaitlist} />
        <FaqSection />
        <ClosingSection onOpenWaitlist={handleOpenWaitlist} />
      </main>
      <LandingFooter />

      <WaitlistModal isOpen={isWaitlistOpen} onClose={() => setIsWaitlistOpen(false)} />
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSwitchToWaitlist={handleOpenWaitlist}
      />
    </div>
  )
}
