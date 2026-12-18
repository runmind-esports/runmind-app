'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Link2, CreditCard, Zap, CheckCircle2, X, LogOut, MessageCircle, Download } from 'lucide-react'
import { cn } from '@/lib/utils'
import { IntegrationsSection } from '@/features/settings/components/IntegrationsSection'
import { PlansSection } from '@/features/settings/components/PlansSection'
import { InstallAppSection } from '@/features/settings/components/InstallAppSection'
import { ConsumptionSection } from '@/features/runPoints/components/ConsumptionSection'
import { useUserTier } from '@/features/subscription'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { WhatsAppCTA } from '@/features/whatsapp-cta'
import { WhatsAppDeviceSection } from '@/features/whatsapp-device'

const TABS = [
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'integrations', label: 'Integrações', icon: Link2 },
  { id: 'plans', label: 'Planos', icon: CreditCard },
  { id: 'consumption', label: 'Consumo', icon: Zap },
  { id: 'install', label: 'Instalar', icon: Download },
] as const

type TabId = typeof TABS[number]['id']

function SettingsContent() {
  const [activeTab, setActiveTab] = useState<TabId>('whatsapp')
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const searchParams = useSearchParams()
  const router = useRouter()
  const { invalidateTier } = useUserTier()
  const { logout } = useAuth()

  useEffect(() => {
    const subscription = searchParams.get('subscription')
    if (subscription === 'success') {
      invalidateTier()
      setShowSuccessModal(true)
      setActiveTab('plans')
      window.history.replaceState({}, '', '/settings')
    } else if (subscription === 'cancelled') {
      window.history.replaceState({}, '', '/settings')
    }

    // WhatsApp device unlink re-auth retry: user completed a fresh
    // Google/Strava login after a REAUTH_REQUIRED response and landed
    // back here via /settings?retry_unlink=1 (see
    // .planning/fixes/whatsapp-unlink-reauth-redesign.md). The
    // "integrations" tab hosts WhatsAppDeviceSection, which reads this
    // same param to auto-retry the unlink call; it also strips the param.
    if (searchParams.get('retry_unlink') === '1') {
      setActiveTab('integrations')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Success Modal */}
      {showSuccessModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="relative mx-4 w-full max-w-sm bg-background-secondary rounded-2xl border border-border p-8 text-center animate-in zoom-in-95 fade-in duration-300">
            <button
              onClick={() => setShowSuccessModal(false)}
              className="absolute top-4 right-4 text-foreground-muted hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 rounded-full bg-green-500/15 flex items-center justify-center animate-in zoom-in-50 duration-500">
                <CheckCircle2 className="w-10 h-10 text-green-400" />
              </div>
            </div>

            <h2 className="font-display font-bold text-xl text-foreground mb-2">
              Assinatura ativada!
            </h2>
            <p className="text-sm text-foreground-muted mb-6">
              Seu plano foi atualizado com sucesso.
            </p>

            {/* WhatsApp CTA — pós-checkout Stripe (D-F3).
                showQR={false} é deliberado: modal é max-w-sm (~320px de área útil),
                QR side-by-side estouraria o layout. Desktop users pegam o QR na
                PlanilhaScreen (onboarding) ou em surfaces fullscreen futuras. */}
            <div className="my-5 h-px bg-border" />
            <p className="text-xs text-foreground-muted mb-3">
              Continue a conversa no WhatsApp
            </p>
            <WhatsAppCTA variant="primary" showQR={false} className="mb-5" />

            <div className="flex flex-col gap-3">
              <button
                onClick={() => router.push('/chat')}
                className="w-full px-4 py-2.5 rounded-full bg-accent text-background text-sm font-bold hover:bg-accent/90 transition-colors"
              >
                Voltar ao chat
              </button>
              <button
                onClick={() => setShowSuccessModal(false)}
                className="w-full px-4 py-2.5 rounded-full bg-background-tertiary text-foreground text-sm font-bold hover:bg-background-tertiary/80 transition-colors"
              >
                Ver meu plano
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Header — compact, chat-style */}
      <header className="sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <Link
            href="/chat"
            className="p-1.5 -ml-1.5 rounded-lg text-foreground-muted hover:text-foreground hover:bg-background-secondary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display font-bold text-base text-foreground flex-1">
            Configurações
          </h1>
          <button
            onClick={logout}
            className="p-1.5 rounded-lg text-foreground-muted hover:text-red-400 hover:bg-red-500/10 transition-colors"
            title="Sair"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      {/* Tabs — underline style, horizontally scrollable so labels never overlap on narrow screens */}
      <nav className="border-b border-border bg-background">
        <div className="max-w-2xl mx-auto px-4">
          <div className="flex overflow-x-auto no-scrollbar">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'relative flex-shrink-0 flex items-center justify-center gap-2 px-3 py-3 text-sm font-medium whitespace-nowrap transition-colors sm:flex-1',
                    isActive
                      ? 'text-foreground'
                      : 'text-foreground-muted hover:text-foreground'
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="text-xs sm:text-sm">{tab.label}</span>
                  {isActive && (
                    <span className="absolute bottom-0 inset-x-0 h-0.5 bg-accent rounded-full" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Content — scrollable area */}
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 py-6">
          {activeTab === 'whatsapp' && (
            <section className="space-y-4">
              <div>
                <h2 className="font-display font-bold text-lg text-foreground mb-1">
                  Conversar no WhatsApp
                </h2>
                <p className="text-sm text-foreground-muted">
                  O Runmind funciona via WhatsApp. Toque no botão pra abrir uma conversa
                  com o coach — depois disso é só mandar áudio ou texto.
                </p>
              </div>
              <WhatsAppCTA variant="primary" showQR={true} />
            </section>
          )}
          {activeTab === 'integrations' && (
            <div className="space-y-8">
              <WhatsAppDeviceSection />
              <IntegrationsSection />
            </div>
          )}
          {activeTab === 'plans' && <PlansSection />}
          {activeTab === 'consumption' && <ConsumptionSection />}
          {activeTab === 'install' && <InstallAppSection />}
        </div>
      </main>
    </div>
  )
}

export default function SettingsPage() {
  return (
    <Suspense>
      <SettingsContent />
    </Suspense>
  )
}
