import type { Asset, NoheadRecord } from "@nohead/sdk"
import type { Agent, ListingCard, ListingDetail, Neighbourhood, Photo } from "#shared/types/listing"

/** A listing's fields, as nohead.schema.yaml has them. */
export interface ListingData {
  title: string
  slug: string
  deal: "Sale" | "Rent"
  type: string
  price: number
  bedrooms: number
  bathrooms: number
  floor_area: number
  neighbourhood: string
  address: string
  lat: number
  lng: number
  photos: string[]
  agent: string
  listed_on: string
  summary: string
  description: string
}

/** An agent's fields. */
export interface AgentData {
  name: string
  slug: string
  photo: string
  phone: string
  email: string
  bio: string
}

/** A neighbourhood's fields. */
export interface NeighbourhoodData {
  name: string
  slug: string
  photo: string
  summary: string
}

/** An agent or a neighbourhood read with `expand: ["photo"]`, or embedded with `agent.photo`. */
export type AgentRecord = NoheadRecord<AgentData, { photo: Asset | null }>
export type NeighbourhoodRecord = NoheadRecord<NeighbourhoodData, { photo: Asset | null }>

/** What a listing's card expands: `expand: ["photos", "neighbourhood"]`. */
export type CardExpansion = { photos: Asset[]; neighbourhood: NoheadRecord<NeighbourhoodData> | null }

/** What a listing's page expands: its card's, and its agent with the agent's photo (`agent.photo`). */
export type DetailExpansion = CardExpansion & { agent: AgentRecord | null }

/** A listing as its page reads it. */
export type ListingRecord = NoheadRecord<ListingData, DetailExpansion>

/** An asset as a photo, if it's an image. */
export function photoOf(asset: Asset | null | undefined): Photo | null {
  if (!asset?.image_url || !asset.width || !asset.height) return null
  return { url: asset.image_url, width: asset.width, height: asset.height, alt: asset.alt ?? "" }
}

/** A listing as a card. */
export function cardOf({ data, expanded }: NoheadRecord<ListingData, CardExpansion>): ListingCard {
  return {
    slug: data.slug,
    title: data.title,
    deal: data.deal,
    type: data.type,
    price: data.price,
    bedrooms: data.bedrooms,
    bathrooms: data.bathrooms,
    floorArea: data.floor_area,
    neighbourhood: expanded.neighbourhood?.data.name ?? "",
    lat: data.lat,
    lng: data.lng,
    cover: photoOf(expanded.photos[0]),
  }
}

/** An agent, with their photo. */
export function agentOf({ data, expanded }: AgentRecord): Agent {
  return {
    name: data.name,
    slug: data.slug,
    phone: data.phone,
    email: data.email,
    bio: data.bio,
    photo: photoOf(expanded.photo),
  }
}

/** A listing, read with its rich text as HTML, for its page. */
export function detailOf(record: ListingRecord): ListingDetail {
  const { data, expanded } = record
  return {
    ...cardOf(record),
    neighbourhoodSlug: expanded.neighbourhood?.data.slug ?? "",
    address: data.address,
    listedOn: data.listed_on,
    summary: data.summary,
    description: data.description,
    photos: expanded.photos.map(photoOf).filter((photo) => photo !== null),
    agent: expanded.agent && agentOf(expanded.agent),
  }
}

/** A neighbourhood, with its photo. */
export function neighbourhoodOf({ data, expanded }: NeighbourhoodRecord): Neighbourhood {
  return { name: data.name, slug: data.slug, summary: data.summary, photo: photoOf(expanded.photo) }
}
