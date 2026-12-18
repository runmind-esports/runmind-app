'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { usePortalAuth } from '@/features/portal-auth'
import { TrainerPortal } from '@/features/portal-coaching'

export default function PortalTrainerPage() {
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

  return <TrainerPortal />
}
