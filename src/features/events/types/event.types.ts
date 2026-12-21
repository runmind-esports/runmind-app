export interface EventItem {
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
}
