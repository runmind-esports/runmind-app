import { headers } from 'next/headers'
import { LandingPage } from '@/features/landing'
import { isProductionHost } from '@/shared/lib/frontendHost'

export default function Page() {
  const host = headers().get('host')
  const showLogin = !isProductionHost(host)

  return <LandingPage showLogin={showLogin} />
}
