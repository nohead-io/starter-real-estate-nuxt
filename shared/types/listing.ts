/** A photo as the pages show it: its address on Nohead's image CDN, size and alt text. */
export interface Photo {
  url: string
  width: number
  height: number
  alt: string
}

/** A listing as lists show it: a card with its cover. */
export interface ListingCard {
  slug: string
  title: string
  deal: "Sale" | "Rent"
  type: string
  price: number
  bedrooms: number
  bathrooms: number
  floorArea: number
  neighbourhood: string
  lat: number
  lng: number
  cover: Photo | null
}

/** A listing's agent, who answers its inquiries. */
export interface Agent {
  name: string
  slug: string
  phone: string
  email: string
  bio: string
  photo: Photo | null
}

/** A listing as its page shows it. */
export interface ListingDetail extends ListingCard {
  neighbourhoodSlug: string
  address: string
  lat: number
  lng: number
  listedOn: string
  summary: string
  /** The description as HTML, every text and attribute escaped by Nohead. */
  description: string
  photos: Photo[]
  agent: Agent | null
}

/** A neighbourhood, with its photo. */
export interface Neighbourhood {
  name: string
  slug: string
  summary: string
  photo: Photo | null
}

/** The fields a visitor fills in to ask about a listing. The server picks these, and nothing else. */
export type InquiryField = "name" | "email" | "phone" | "message"

/** What sending an inquiry came to. */
export interface InquiryResult {
  sent: boolean
  /** A problem per field, in the API's words. */
  errors?: Partial<Record<InquiryField, string>>
  /** A problem with the whole form. */
  error?: string
}
