// The public production domain is waitlist-only — login and the full app
// are disabled there for now. Every other host (staging.runmind.com.br,
// localhost, a future preview deploy) keeps full functionality for testing.
const PRODUCTION_HOSTS = ['runmind.com.br', 'www.runmind.com.br']

export function isProductionHost(host: string | null): boolean {
  if (!host) return false
  const hostname = host.split(':')[0].toLowerCase()
  return PRODUCTION_HOSTS.includes(hostname)
}

// Login on the production domain opens on launch day: set LOGIN_ENABLED=true
// on the Cloud Run service (read at request time, no rebuild). Other hosts
// always have it.
export function isLoginEnabled(host: string | null): boolean {
  return !isProductionHost(host) || process.env.LOGIN_ENABLED === 'true'
}
