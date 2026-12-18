'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { usePortalAuth } from '@/features/portal-auth'

export default function PortalIndexPage() {
  const router = useRouter()
  const { isAuthenticated, role } = usePortalAuth()

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/portal/login')
    } else {
      router.replace(role === 'trainer' ? '/portal/trainer' : '/portal/promo-codes')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return null
}
