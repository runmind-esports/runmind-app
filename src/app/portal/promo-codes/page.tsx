'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { LogOut } from 'lucide-react'
import { usePortalAuth } from '@/features/portal-auth'
import { PromoCodesSection } from '@/features/portal-promo-codes'

export default function PortalPromoCodesPage() {
  const router = useRouter()
  const { isAuthenticated, role, email, logout } = usePortalAuth()

  useEffect(() => {
    if (!isAuthenticated || role !== 'admin') {
      router.replace('/portal/login')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!isAuthenticated || role !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="flex items-center justify-between h-14 px-6 border-b border-border">
        <h1 className="font-display font-bold text-sm text-foreground">Portal RunMind</h1>
        <div className="flex items-center gap-3">
          <span className="text-xs text-foreground-muted">{email}</span>
          <button
            onClick={logout}
            className="p-1.5 rounded-lg text-foreground-muted hover:text-red-400 hover:bg-red-500/10 transition-colors"
            title="Sair"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-6 py-8">
        <PromoCodesSection />
      </main>
    </div>
  )
}
