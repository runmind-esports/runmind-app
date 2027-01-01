import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { LoginPage } from '@/features/auth'
import { isLoginEnabled } from '@/shared/lib/frontendHost'

// /login stays off on the public production domain until LOGIN_ENABLED=true
// (launch day) — direct navigation here bounces to the landing page.
// Every other host (staging.runmind.com.br, localhost) keeps it working.
export default function Page() {
  const host = headers().get('host')
  if (!isLoginEnabled(host)) {
    redirect('/')
  }

  return <LoginPage />
}
