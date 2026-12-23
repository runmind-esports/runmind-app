import { AxiosError } from 'axios'
import { runmidApiClient } from '@/shared/lib/apiClient'
import type { WaitlistPayload } from './waitlist.schema'

// runmid-api's error messages are otherwise plain-English developer
// strings (a defense-in-depth backstop -- the client-side zod schema
// already blocks submission before this call ever fires with invalid
// field formats), so every other code still collapses into one generic
// pt-BR message. INVITE_CODE_NOT_REGISTERED is the one exception: the
// code can be perfectly well-formed and still not match any active promo
// code, so it's a real, expected outcome the user needs a specific
// message for.
const INVITE_CODE_NOT_REGISTERED_MESSAGE = 'Código convite inválido. Confira e tente novamente.'
const DEFAULT_ERROR_MESSAGE = 'Não foi possível enviar sua inscrição. Tente novamente.'

interface ErrorBodyShape {
  code?: unknown
}

export const waitlistApi = {
  submit: async (payload: WaitlistPayload): Promise<void> => {
    try {
      await runmidApiClient.post('/api/v1/waitlist', payload)
    } catch (error) {
      if (error instanceof AxiosError) {
        const data = error.response?.data as ErrorBodyShape | undefined
        if (data?.code === 'INVITE_CODE_NOT_REGISTERED') {
          throw new Error(INVITE_CODE_NOT_REGISTERED_MESSAGE)
        }
      }
      throw new Error(DEFAULT_ERROR_MESSAGE)
    }
  },
}
