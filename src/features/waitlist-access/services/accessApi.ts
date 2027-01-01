import { AxiosError } from 'axios'
import { runmidApiClient } from '@/shared/lib/apiClient'

// runmid-api's "primeiro pelotão" gate (SIGNUP_GATE=waitlist): a new
// account stays pending until its login e-mail, or the invite code plus
// e-mail typed here, matches a waitlist entry.

export type AccessStatus = 'active' | 'pending'

export interface AccessState {
  status: AccessStatus
  gate: 'open' | 'waitlist'
}

export interface ClaimAccessRequest {
  inviteCode: string
  email: string
}

const CLAIM_ERROR_MESSAGES: Record<string, string> = {
  WAITLIST_NOT_FOUND:
    'Não encontramos uma inscrição com esse código e esse e-mail. Confira se são os mesmos do formulário.',
  WAITLIST_ALREADY_CLAIMED:
    'Essa inscrição já foi usada por outra conta. Fale com a gente pelo Instagram @runmind.',
  TOO_MANY_ATTEMPTS: 'Muitas tentativas. Espere um pouco e tente de novo.',
  INVALID_INPUT: 'Confira o código convite e o e-mail.',
}
const DEFAULT_CLAIM_ERROR = 'Não foi possível confirmar agora. Tente novamente.'

export const accessApi = {
  getAccess: async (): Promise<AccessState> => {
    const response = await runmidApiClient.get<AccessState>('/api/v1/waitlist/access')
    return response.data
  },

  claim: async (request: ClaimAccessRequest): Promise<AccessState> => {
    try {
      const response = await runmidApiClient.post<AccessState>('/api/v1/waitlist/claim', {
        inviteCode: request.inviteCode.trim().toUpperCase(),
        email: request.email.trim().toLowerCase(),
      })
      return response.data
    } catch (error) {
      if (error instanceof AxiosError) {
        const code = (error.response?.data as { code?: unknown } | undefined)?.code
        if (typeof code === 'string' && CLAIM_ERROR_MESSAGES[code]) {
          throw new Error(CLAIM_ERROR_MESSAGES[code])
        }
      }
      console.error('Error claiming waitlist access:', error)
      throw new Error(DEFAULT_CLAIM_ERROR)
    }
  },
}

export const WAITLIST_ACCESS_PATH = '/primeiro-pelotao'
