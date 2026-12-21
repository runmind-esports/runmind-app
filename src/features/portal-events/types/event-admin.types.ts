export interface EventAdmin {
  id: string
  title: string
  description: string
  coverImageUrl: string
  eventDate: string
  location: string
  distances: string[]
  registrationUrl: string
  discountEnabled: boolean
  discountLabel?: string
  active: boolean
  createdBy?: string
  createdAt: string
}

export interface EventFormInput {
  title: string
  description: string
  coverImageUrl: string
  eventDate: string
  location: string
  distances: string[]
  registrationUrl: string
  discountEnabled: boolean
  discountLabel: string
  active: boolean
}
