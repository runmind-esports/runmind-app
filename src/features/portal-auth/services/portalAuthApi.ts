import { portalApiClient, portalTokenStorage } from '@/shared/lib/apiClient'
import type { PortalLoginInput, PortalLoginResponse } from '../types/portal-auth.types'

interface PortalTokenPayload {
  sub?: string
  email?: string
  role?: string
  exp?: number
}

function decodeJwtPayload(token: string): PortalTokenPayload | null {
  try {
    const base64Payload = token.split('.')[1]
    const bytes = Uint8Array.from(atob(base64Payload), (c) => c.charCodeAt(0))
    return JSON.parse(new TextDecoder().decode(bytes))
  } catch {
    return null
  }
}

function isTokenExpired(token: string): boolean {
  const payload = decodeJwtPayload(token)
  if (!payload?.exp) return true
  return payload.exp * 1000 < Date.now()
}

export const portalAuthApi = {
  async login(input: PortalLoginInput): Promise<void> {
    const { data } = await portalApiClient.post<PortalLoginResponse>('/api/v1/portal/auth/login', input)
    portalTokenStorage.setAccessToken(data.accessToken)
  },

  logout(): void {
    portalTokenStorage.clearAccessToken()
  },

  isAuthenticated(): boolean {
    const token = portalTokenStorage.getAccessToken()
    if (!token) return false
    if (isTokenExpired(token)) {
      portalTokenStorage.clearAccessToken()
      return false
    }
    return true
  },

  getRole(): string | null {
    const token = portalTokenStorage.getAccessToken()
    if (!token) return null
    return decodeJwtPayload(token)?.role ?? null
  },

  getEmail(): string | null {
    const token = portalTokenStorage.getAccessToken()
    if (!token) return null
    return decodeJwtPayload(token)?.email ?? null
  },

  getId(): string | null {
    const token = portalTokenStorage.getAccessToken()
    if (!token) return null
    return decodeJwtPayload(token)?.sub ?? null
  },
}
