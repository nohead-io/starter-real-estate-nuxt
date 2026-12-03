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

/** A listing's agent. */
export interface Agent {
  name: string
  phone: string
  email: string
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
