export interface WaitlistEntry {
  id: string
  inviteCode: string
  fullName: string
  whatsapp: string // digits only, e.g. "11988887777"
  email: string
  instagram: string // includes the leading "@"
  consentAt: string
  source: string
  createdAt: string
  claimedAt?: string | null // account admitted with this entry (primeiro pelotão gate)
  claimedUserId?: string | null
}
