import { runmidApiClient } from '@/shared/lib/apiClient'

export interface GarminStatus {
  connected: boolean
  garminUserId?: string
  expiresAt?: string
  isExpired?: boolean
}

export interface GarminTokenResponse {
  garminUserId: string
  expiresAt: string
  connected: boolean
  accessToken?: string
  refreshToken?: string
}

export interface GarminLoginResponse {
  accessToken: string
  refreshToken: string
  expiresIn: number
  tokenType: string
  user: {
    id: string
    username: string
    firstName: string
    lastName: string
    fullName: string
  }
}

export interface ExchangeGarminCodeParams {
  code: string
  codeVerifier: string
  redirectUri: string
}

export const garminApi = {
  /**
   * Exchange authorization code for access token (ATTACH flow) — requires
   * an existing session, ties Garmin to that account.
   */
  exchangeCode: async ({ code, codeVerifier, redirectUri }: ExchangeGarminCodeParams): Promise<GarminTokenResponse> => {
    const { data } = await runmidApiClient.post<GarminTokenResponse>(
      '/api/v1/garmin/token',
      { code, codeVerifier, redirectUri }
    )
    return data
  },

  /**
   * Primary-auth login via Garmin (LOGIN flow) — no prior session. Backend
   * upserts the user keyed by garmin_user_id and returns a fresh JWT pair.
   */
  login: async ({ code, codeVerifier, redirectUri }: ExchangeGarminCodeParams): Promise<GarminLoginResponse> => {
    const { data } = await runmidApiClient.post<GarminLoginResponse>(
      '/api/v1/auth/garmin',
      { code, codeVerifier, redirectUri }
    )
    return data
  },

  getStatus: async (): Promise<GarminStatus> => {
    try {
      const { data } = await runmidApiClient.get<GarminStatus>('/api/v1/garmin/status')
      return data
    } catch {
      return { connected: false }
    }
  },

  disconnect: async (): Promise<void> => {
    await runmidApiClient.delete('/api/v1/garmin/disconnect')
  },
}
