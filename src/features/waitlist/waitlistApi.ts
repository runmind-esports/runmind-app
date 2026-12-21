import { runmidApiClient } from '@/shared/lib/apiClient'
import type { WaitlistPayload } from './waitlist.schema'

export const waitlistApi = {
  // runmid-api's error messages are plain-English developer strings (a
  // defense-in-depth backstop -- the client-side zod schema already
  // blocks submission before this call ever fires with invalid data), so
  // the UI never threads them through; it always shows one pt-BR message.
  submit: async (payload: WaitlistPayload): Promise<void> => {
    try {
      await runmidApiClient.post('/api/v1/waitlist', payload)
    } catch {
      throw new Error('Não foi possível enviar sua inscrição. Tente novamente.')
    }
  },
}
