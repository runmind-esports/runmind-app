import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { LoginPage } from '@/features/auth'
import { isProductionHost } from '@/shared/lib/frontendHost'

// /login is disabled on the public production domain for now (waitlist
// only) — direct navigation here bounces to the landing page instead.
// Every other host (staging.runmind.com.br, localhost) keeps it working.
export default function Page() {
  const host = headers().get('host')
  if (isProductionHost(host)) {
    redirect('/')
  }

  return <LoginPage />
}
