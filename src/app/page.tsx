import { headers } from 'next/headers'
import { LandingPage } from '@/features/landing'

// The public production domain is waitlist-only (no "Entrar" button) —
// every other host (canary.runmind.com.br, staging.runmind.com.br,
// localhost, the raw Cloud Run URL) keeps the full login flow so testers
// can still reach the real app. One image, one deploy, host decides.
const PRODUCTION_HOSTS = ['runmind.com.br', 'www.runmind.com.br']

function isProductionHost(host: string | null): boolean {
  if (!host) return false
  const hostname = host.split(':')[0].toLowerCase()
  return PRODUCTION_HOSTS.includes(hostname)
}

export default function Page() {
  const host = headers().get('host')
  const showLogin = !isProductionHost(host)

  return <LandingPage showLogin={showLogin} />
}
