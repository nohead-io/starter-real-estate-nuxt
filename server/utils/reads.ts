import type { ListingCard, ListingDetail } from "#shared/types/listing"
import type { CardExpansion, DetailExpansion, ListingData } from "./content"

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
