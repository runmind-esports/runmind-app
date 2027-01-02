import { LAUNCH_AT } from '@/features/waitlist/launch'

// The public production domain is waitlist-only — login and the full app
// are disabled there for now. Every other host (staging.runmind.com.br,
// localhost, a future preview deploy) keeps full functionality for testing.
const PRODUCTION_HOSTS = ['runmind.com.br', 'www.runmind.com.br']

// GATED_HOSTS (comma-separated, read at request time) adds hosts that behave
// like production, e.g. staging.runmind.com.br rehearsing the launch.
function gatedHosts(): string[] {
  const extra = (process.env.GATED_HOSTS || '')
    .split(',')
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean)
  return [...PRODUCTION_HOSTS, ...extra]
}

export function isProductionHost(host: string | null): boolean {
  if (!host) return false
  const hostname = host.split(':')[0].toLowerCase()
  return gatedHosts().includes(hostname)
}

// Login on the production domain opens by itself at the launch moment (the
// landing countdown's LAUNCH_AT, 04/01/2027 00:00 BRT); LOGIN_ENABLED=true
// on the Cloud Run service opens it earlier (read at request time, no
// rebuild). Other hosts always have it.
export function isLoginEnabled(host: string | null, now: number = Date.now()): boolean {
  return !isProductionHost(host) || process.env.LOGIN_ENABLED === 'true' || now >= LAUNCH_AT
}
