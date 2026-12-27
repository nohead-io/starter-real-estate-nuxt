import type { ExpandedAsset, ExpandedRecord, SearchHit } from "@nohead/sdk/search"
import type { ListingCard } from "#shared/types/listing"
import type { ListingsData, NeighbourhoodsData } from "~~/nohead-types"

/** A listing as public search returns it: its fields, its neighbourhood's name and its photos. */
export type ListingHit = SearchHit<
  Pick<
    ListingsData<string>,
    "slug" | "title" | "deal" | "type" | "price" | "bedrooms" | "bathrooms" | "floor_area" | "lat" | "lng"
  >,
  { neighbourhood: ExpandedRecord<Pick<NeighbourhoodsData, "name">> | null; photos: ExpandedAsset[] }
>

/** A search hit as a card, like the server's own: everything it shows comes in the hit. */
export function cardOfHit({ data, expanded }: ListingHit): ListingCard {
  const cover = expanded.photos?.[0]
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
    cover:
      cover?.image_url && cover.width && cover.height
        ? { url: cover.image_url, width: cover.width, height: cover.height, alt: cover.alt ?? "" }
        : null,
  }
}

/** The fields the filters search on, as search hits have them. */
export const FIELDS = {
  type: "data.type",
  area: "expanded.neighbourhood.data.name",
  beds: "data.bedrooms",
  price: "data.price",
  size: "data.floor_area",
} as const

/** The bedroom filter's choices: at least so many. */
export const BEDROOM_CHOICES = [
  { label: "Any bedrooms" },
  { label: "1+ bedrooms", start: 1 },
  { label: "2+ bedrooms", start: 2 },
  { label: "3+ bedrooms", start: 3 },
  { label: "4+ bedrooms", start: 4 },
]

/**
 * How many choices a refinement list asks search for: every type and
 * neighbourhood, up to the most values Meilisearch returns for a facet (100
 * unless the index says otherwise). One left out would show as having no homes.
 */
export const FACET_LIMIT = 100

/** The refinement lists' order, alphabetical: one array for good, as a new one each render rebuilds the widget. */
export const BY_NAME = ["name:asc"]
