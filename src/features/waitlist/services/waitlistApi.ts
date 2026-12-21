import axios from 'axios'
import { WaitlistInput } from '../schemas/waitlist.schema'

export const waitlistApi = {
  async join(input: WaitlistInput): Promise<void> {
    await axios.post('/api/waitlist', input)
  },
}
