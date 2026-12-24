'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, ArrowRight, Link2, CreditCard, Zap, CheckCircle2, X, Download, UserCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { IntegrationsSection } from '@/features/settings/components/IntegrationsSection'
import { PlansSection } from '@/features/settings/components/PlansSection'
import { InstallAppSection } from '@/features/settings/components/InstallAppSection'
import { ConsumptionSection } from '@/features/runPoints/components/ConsumptionSection'
import { useUserTier } from '@/features/subscription'
import { WhatsAppCTA } from '@/features/whatsapp-cta'
import { WhatsAppDeviceSection } from '@/features/whatsapp-device'
import { AccountSection, DeleteAccountSection } from '@/features/account'

const TABS = [
  { id: 'integrations', label: 'Integrações', icon: Link2 },
  { id: 'plans', label: 'Planos', icon: CreditCard },
  { id: 'consumption', label: 'Consumo', icon: Zap },
  { id: 'install', label: 'Instalar', icon: Download },
  { id: 'account', label: 'Conta', icon: UserCircle },
] as const

type TabId = typeof TABS[number]['id']

const TAB_TITLES: Record<TabId, string> = {
  integrations: 'Integrações',
  plans: 'Planos',
  consumption: 'Consumo',
  install: 'Instalar app',
  account: 'Conta',
}

function SettingsContent() {
  const [activeTab, setActiveTab] = useState<TabId>('integrations')
  const [showSuccessModal, setShowSuccessModal] = useState(false)
  const searchParams = useSearchParams()
  const { invalidateTier } = useUserTier()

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
    // "integrations" tab hosts WhatsAppDeviceSection (device linking) and
    // IntegrationsSection, and reads this same param to auto-retry the
    // unlink call; it also strips the param.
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

            {/* WhatsApp CTA — pós-checkout Stripe (D-F3). The single primary
                action: continuing on WhatsApp is the product's main channel.
                showQR={false} é deliberado: modal é max-w-sm (~320px de área útil),
                QR side-by-side estouraria o layout. Desktop users pegam o QR na
                PlanilhaScreen (onboarding) ou em surfaces fullscreen futuras. */}
            <div className="my-5 h-px bg-border" />
            <p className="text-xs text-foreground-muted mb-3">
              Continue a conversa no WhatsApp
            </p>
            <WhatsAppCTA variant="primary" showQR={false} className="mb-5" />

            {/* One quiet secondary escape hatch — closing here already puts
                the person back on the Planos tab they just upgraded on, so
                a separate "Ver meu plano" button was a dead-end duplicate
                of this same action. */}
            <button
              onClick={() => setShowSuccessModal(false)}
              className="mx-auto flex items-center gap-1 text-sm text-foreground-muted hover:text-foreground transition-colors"
            >
              Continuar no navegador
              <ArrowRight className="w-4 h-4" />
            </button>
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
            {/* Capped to a readable column on desktop for every tab except
                Planos: its plan-comparison grid is the one piece that
                genuinely needs the full content width to not look cramped
                (see the max-w-sm already on its single-plan upgrade card,
                and the max-w-2xl added directly to its "Seu plano" ribbon
                for everything else on that tab). */}
            {activeTab === 'integrations' && (
              <div className="max-w-2xl space-y-8">
                <WhatsAppDeviceSection />
                <IntegrationsSection />
              </div>
            )}
            {activeTab === 'plans' && <PlansSection />}
            {activeTab === 'consumption' && <div className="max-w-2xl"><ConsumptionSection /></div>}
            {activeTab === 'install' && <div className="max-w-2xl"><InstallAppSection /></div>}
            {activeTab === 'account' && (
              <div className="max-w-2xl">
                <AccountSection />
                <DeleteAccountSection />
              </div>
            )}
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
