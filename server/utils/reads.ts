import type { ListingCard, ListingDetail, Neighbourhood } from "#shared/types/listing"
import type { Asset } from "@nohead/sdk"
import type { CardExpansion, DetailExpansion, ListingData, NeighbourhoodData } from "./content"

// Every read of the site's content from Nohead, for the server routes. A read
// that finds nothing returns undefined.

/** The published listings for sale or to rent (or both), newest first, as cards. */
export async function readListings(deal?: "Sale" | "Rent"): Promise<ListingCard[]> {
  const listings = []
  for await (const record of useNohead().records.list<ListingData, CardExpansion>("listings", {
    filter: deal ? { deal } : {},
    sort: "-listed_on",
    expand: ["photos", "neighbourhood"],
  })) {
    listings.push(cardOf(record))
  }
  return listings
}

/** One published listing, by slug, for its page. */
export async function readListing(slug: string): Promise<ListingDetail | undefined> {
  const page = await useNohead().records.list<ListingData, DetailExpansion>("listings", {
    filter: { slug },
    limit: 1,
    // The agent, and the agent's own photo under the agent's `expanded`.
    expand: ["photos", "neighbourhood", "agent.photo"],
    rich_text: "html",
  })
  const record = page.data[0]
  return record && detailOf(record)
}

/** Every neighbourhood, by name. */
export async function readNeighbourhoods(): Promise<Neighbourhood[]> {
  const neighbourhoods = []
  for await (const record of useNohead().records.list<NeighbourhoodData, { photo: Asset | null }>(
    "neighbourhoods",
    {
      sort: "name",
      expand: ["photo"],
    }
  )) {
    neighbourhoods.push(neighbourhoodOf(record))
  }
  return neighbourhoods
}

/** A neighbourhood, by slug, with its listings, newest first. */
export async function readNeighbourhood(
  slug: string
): Promise<{ neighbourhood: Neighbourhood; listings: ListingCard[] } | undefined> {
  const nohead = useNohead()
  const page = await nohead.records.list<NeighbourhoodData, { photo: Asset | null }>("neighbourhoods", {
    filter: { slug },
    limit: 1,
    expand: ["photo"],
  })
  const record = page.data[0]
  if (!record) return undefined
  const listings = []
  for await (const listing of nohead.records.list<ListingData, CardExpansion>("listings", {
    filter: { neighbourhood: record.id },
    sort: "-listed_on",
    expand: ["photos", "neighbourhood"],
  })) {
    listings.push(cardOf(listing))
  }
  return { neighbourhood: neighbourhoodOf(record), listings }
}

/** The listings' public search index name, read with the site's key (it needs the schema:read scope). */
export async function readSearchIndex(): Promise<string> {
  const { index } = await useNohead().collections.searchIndex.get("listings")
  return index
}
