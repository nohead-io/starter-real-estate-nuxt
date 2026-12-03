import { defineEventHandler, getQuery } from "nuxt/server"

/** The published listings for sale (?deal=Sale) or to rent (?deal=Rent), newest first, as cards. */
export default defineEventHandler(async (event) => {
  const { deal } = getQuery(event)
  return readListings(deal === "Sale" || deal === "Rent" ? deal : undefined)
})
