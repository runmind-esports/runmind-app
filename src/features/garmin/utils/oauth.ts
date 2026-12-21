const GARMIN_CLIENT_ID = process.env.NEXT_PUBLIC_GARMIN_CLIENT_ID || ''
const GARMIN_AUTHORIZE_URL = 'https://connect.garmin.com/oauth2Confirm'

const STATE_KEY = 'garmin_oauth_state'
const VERIFIER_KEY = 'garmin_code_verifier'

function base64url(bytes: Uint8Array): string {
  let binary = ''
  bytes.forEach((b) => { binary += String.fromCharCode(b) })
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function randomVerifier(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return base64url(bytes)
}

async function codeChallengeFor(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return base64url(new Uint8Array(digest))
}

// buildGarminAuthUrl is async — PKCE's code_challenge requires a SHA256
// digest (Web Crypto, which is itself async), unlike Strava's plain
// state-only flow.
export async function buildGarminAuthUrl(redirectUri: string): Promise<string> {
  if (typeof window === 'undefined') return ''

  const state = crypto.randomUUID()
  const verifier = randomVerifier()
  const challenge = await codeChallengeFor(verifier)

  localStorage.setItem(STATE_KEY, state)
  localStorage.setItem(VERIFIER_KEY, verifier)

  const params = new URLSearchParams({
    client_id: GARMIN_CLIENT_ID,
    response_type: 'code',
    state,
    redirect_uri: redirectUri,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  })

  return `${GARMIN_AUTHORIZE_URL}?${params}`
}

export function validateOAuthState(state: string | null): boolean {
  if (typeof window === 'undefined' || !state) return false
  return localStorage.getItem(STATE_KEY) === state
}

export function consumeCodeVerifier(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem(VERIFIER_KEY)
}

export function clearOAuthState(): void {
  if (typeof window === 'undefined') return
  localStorage.removeItem(STATE_KEY)
  localStorage.removeItem(VERIFIER_KEY)
}
