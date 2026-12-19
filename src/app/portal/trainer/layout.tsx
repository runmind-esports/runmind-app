'use client'

import { useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { usePortalAuth, PortalSidebar } from '@/features/portal-auth'

// Portal do Treinador layout — FR1: navegação lateral própria
// (Dashboard, Grupos, Fila de Exceções, Triagem de Segurança) replacing
// TrainerPortal's old internal tabs. Mirrors the (admin) route group's
// layout.tsx pattern (auth check + PortalSidebar + content), now shared
// by every /portal/trainer/* page instead of each page re-checking auth.
export default function PortalTrainerLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { isAuthenticated, role } = usePortalAuth()

  useEffect(() => {
    if (!isAuthenticated || role !== 'trainer') {
      router.replace('/portal/login')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!isAuthenticated || role !== 'trainer') {
    return null
  }

  return (
    <div className="flex min-h-screen bg-background">
      <PortalSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-8 space-y-6">{children}</div>
      </main>
    </div>
  )
}
