'use client'

import { useEffect, ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { usePortalAuth, PortalSidebar } from '@/features/portal-auth'

export default function PortalAdminLayout({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { isAuthenticated, role } = usePortalAuth()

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
    <div className="flex min-h-screen bg-background">
      <PortalSidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto px-8 py-8 space-y-6">{children}</div>
      </main>
    </div>
  )
}
