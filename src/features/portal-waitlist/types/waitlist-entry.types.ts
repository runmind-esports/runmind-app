export interface WaitlistEntry {
  id: string
  inviteCode: string // empty for standby entries
  fullName: string
  whatsapp: string // digits only, e.g. "11988887777"
  email: string
  instagram: string // includes the leading "@"; empty for standby entries
  consentAt: string
  source: string
  createdAt: string
}
