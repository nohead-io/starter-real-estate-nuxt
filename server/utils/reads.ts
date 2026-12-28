import type { Agent, ListingCard, ListingDetail, Neighbourhood } from "#shared/types/listing"
import type { Asset, RecordListParams } from "@nohead/sdk"
import type { AgentsData, ListingsData, NeighbourhoodsData } from "~~/nohead-types"
import type { CardData, CardExpansion, DetailExpansion, ListingRecord, NeighbourhoodRecord } from "./content"

// Every read of the site's content from Nohead, for the server's routes.
// Pre-rendered pages read once, when the site is built, and share one read of
// the listings and one of the neighbourhoods (readForBuild); the pages the
// Worker renders read on each request, only what each page shows. A read that
// finds nothing returns undefined, and its route answers 404.

/** The most records a list's page holds: the fewest requests for a whole collection. */
const PAGE_SIZE = 100

/**
 * What a listing's page reads: its card's photos and neighbourhood, its agent
 * with the agent's own photo, and its description as HTML.
 */
const DETAIL: Pick<RecordListParams, "expand" | "rich_text"> = {
  expand: ["photos", "neighbourhood", "agent.photo"],
  rich_text: "html",
}

let forBuild: Promise<{ listings: ListingRecord[]; neighbourhoods: NeighbourhoodRecord[] }> | undefined

/**
 * Every published listing (as its page reads it, newest first) and every
 * neighbourhood, read once while the site is built: each pre-rendered page
 * picks its own from these, rather than sending a request of its own.
 */
function readForBuild() {
  forBuild ??= (async () => {
    const nohead = useNohead()
    const [listings, neighbourhoods] = await Promise.all([
      Array.fromAsync(
        nohead.records.list<ListingsData<string>, DetailExpansion>("listings", {
          sort: "-listed_on",
          limit: PAGE_SIZE,
          ...DETAIL,
        })
      ),
      Array.fromAsync(
        nohead.records.list<NeighbourhoodsData, { photo: Asset | null }>("neighbourhoods", {
          sort: "name",
          limit: PAGE_SIZE,
          expand: ["photo"],
        })
      ),
    ])
    return { listings, neighbourhoods }
  })()
  // A failed read is forgotten, so the build's retry of a page reads again.
  forBuild.catch(() => (forBuild = undefined))
  return forBuild
}

/** The published listings for sale or to rent (or both), newest first, as cards. */
export async function readListings(deal?: "Sale" | "Rent"): Promise<ListingCard[]> {
  if (import.meta.prerender) {
    const { listings } = await readForBuild()
    return listings.filter((listing) => !deal || listing.data.deal === deal).map(cardOf)
  }
  const listings = []
  for await (const record of useNohead().records.list<CardData, CardExpansion>("listings", {
    filter: deal ? { deal } : {},
    sort: "-listed_on",
    limit: PAGE_SIZE,
    expand: ["photos", "neighbourhood"],
  })) {
    listings.push(cardOf(record))
  }
  return listings
}

/** One published listing, by slug, for its page. */
export async function readListing(slug: string): Promise<ListingDetail | undefined> {
  const record = import.meta.prerender
    ? (await readForBuild()).listings.find((listing) => listing.data.slug === slug)
    : (
        await useNohead().records.list<ListingsData<string>, DetailExpansion>("listings", {
          filter: { slug },
          limit: 1,
          ...DETAIL,
        })
      ).data[0]
  return record && detailOf(record)
}

/** Every neighbourhood, by name. */
export async function readNeighbourhoods(): Promise<Neighbourhood[]> {
  if (import.meta.prerender) return (await readForBuild()).neighbourhoods.map(neighbourhoodOf)
  const neighbourhoods = []
  for await (const record of useNohead().records.list<NeighbourhoodsData, { photo: Asset | null }>(
    "neighbourhoods",
    {
      sort: "name",
      limit: PAGE_SIZE,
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
  if (import.meta.prerender) {
    const { listings, neighbourhoods } = await readForBuild()
    const record = neighbourhoods.find((neighbourhood) => neighbourhood.data.slug === slug)
    if (!record) return undefined
    return {
      neighbourhood: neighbourhoodOf(record),
      listings: listings.filter((listing) => listing.data.neighbourhood === record.id).map(cardOf),
    }
  }
  const nohead = useNohead()
  const page = await nohead.records.list<NeighbourhoodsData, { photo: Asset | null }>("neighbourhoods", {
    filter: { slug },
    limit: 1,
    expand: ["photo"],
  })
  const record = page.data[0]
  if (!record) return undefined
  const listings = []
  for await (const listing of nohead.records.list<CardData, CardExpansion>("listings", {
    filter: { neighbourhood: record.id },
    sort: "-listed_on",
    limit: PAGE_SIZE,
    expand: ["photos", "neighbourhood"],
  })) {
    listings.push(cardOf(listing))
  }
  return { neighbourhood: neighbourhoodOf(record), listings }
}

/** The agency's agents, by name, with their photos. */
export async function readAgents(): Promise<Agent[]> {
  const agents = []
  for await (const record of useNohead().records.list<AgentsData, { photo: Asset | null }>("agents", {
    sort: "name",
    limit: PAGE_SIZE,
    expand: ["photo"],
  })) {
    agents.push(agentOf(record))
  }
  return agents
}

/** The listings' public search index name, read with the site's key (it needs the schema:read scope). */
export async function readSearchIndex(): Promise<string> {
  const { index } = await useNohead().collections.searchIndex.get("listings")
  return index
}
