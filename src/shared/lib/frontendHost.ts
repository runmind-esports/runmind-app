// The public production domain is waitlist-only — login and the full app
// are disabled there for now. Every other host (staging.runmind.com.br,
// localhost, a future preview deploy) keeps full functionality for testing.
const PRODUCTION_HOSTS = ['runmind.com.br', 'www.runmind.com.br']

export function isProductionHost(host: string | null): boolean {
  if (!host) return false
  const hostname = host.split(':')[0].toLowerCase()
  return PRODUCTION_HOSTS.includes(hostname)
}
