'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Link2, CreditCard, Zap, CheckCircle2, X, LogOut, MessageCircle, Download, UserCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { IntegrationsSection } from '@/features/settings/components/IntegrationsSection'
import { PlansSection } from '@/features/settings/components/PlansSection'
import { InstallAppSection } from '@/features/settings/components/InstallAppSection'
import { ConsumptionSection } from '@/features/runPoints/components/ConsumptionSection'
import { useUserTier } from '@/features/subscription'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { WhatsAppCTA } from '@/features/whatsapp-cta'
import { WhatsAppDeviceSection } from '@/features/whatsapp-device'
import { DeleteAccountSection } from '@/features/account'

const TABS = [
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle },
  { id: 'integrations', label: 'Integrações', icon: Link2 },
  { id: 'plans', label: 'Planos', icon: CreditCard },
  { id: 'consumption', label: 'Consumo', icon: Zap },
  { id: 'install', label: 'Instalar', icon: Download },
  { id: 'account', label: 'Conta', icon: UserCircle },
] as const

type TabId = typeof TABS[number]['id']

const TAB_TITLES: Record<TabId, string> = {
  whatsapp: 'WhatsApp',
  integrations: 'Integrações',
  plans: 'Planos',
  consumption: 'Consumo',
  install: 'Instalar app',
  account: 'Conta',
}

function SettingsContent() {
  const [activeTab, setActiveTab] = useState<TabId>('whatsapp')
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const searchParams = useSearchParams()
  const router = useRouter()
  const { invalidateTier } = useUserTier()
  const { logout } = useAuth()

  useEffect(() => {
    // Deep-link into a specific tab, e.g. /settings?tab=plans from the
    // chat's "Fazer upgrade" button so it lands on Planos instead of just
    // opening Settings on its default tab.
    const tab = searchParams.get('tab')
    if (tab && TABS.some((t) => t.id === tab)) {
      setActiveTab(tab as TabId)
    }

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

    // Account-deletion re-auth retry: user completed a fresh
    // Google/Strava login after a REAUTH_REQUIRED response and landed
    // back here via /settings?retry_delete_account=1. The "account" tab
    // hosts DeleteAccountSection, which reads this same param to
    // auto-retry the delete call; it also strips the param.
    if (searchParams.get('retry_delete_account') === '1') {
      setActiveTab('account')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams])

  return (
    <div className="h-screen bg-background">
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

      {/* Full-bleed app section — sidebar + content, same shell as the rest of the app */}
      <div className="flex flex-col md:flex-row w-full h-screen bg-background">
        {/* Sidebar — vertical nav on desktop, horizontal scroll on mobile */}
        <aside className="shrink-0 flex flex-col border-b border-border md:border-b-0 md:border-r md:w-56 bg-background">
          <div className="flex items-center gap-3 h-14 px-4">
            <Link
              href="/chat"
              className="p-1.5 -ml-1.5 rounded-lg text-foreground-muted hover:text-foreground hover:bg-background-tertiary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="font-display font-bold text-sm text-foreground flex-1">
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

          <nav className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar px-2 pb-3 md:px-3 md:pb-4">
            {TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex items-center gap-2.5 shrink-0 md:w-full px-3 py-2 rounded-lg text-xs md:text-sm font-medium whitespace-nowrap transition-colors',
                    isActive
                      ? 'bg-background-tertiary text-foreground'
                      : 'text-foreground-muted hover:text-foreground hover:bg-background-tertiary/60'
                  )}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {tab.label}
                </button>
              )
            })}
          </nav>
        </aside>

        {/* Content */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <div className="hidden md:flex items-center h-14 px-6 border-b border-border shrink-0">
            <h2 className="font-display font-semibold text-sm text-foreground-muted">
              {TAB_TITLES[activeTab]}
            </h2>
          </div>
          <main className="flex-1 overflow-y-auto px-5 py-6 md:px-8">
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
            {activeTab === 'account' && <DeleteAccountSection />}
          </main>
        </div>
      </div>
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
