import { createError, defineEventHandler, getRouterParam } from "nuxt/server"

/** One published listing, by slug, for its page. */
export default defineEventHandler(async (event) => {
  const listing = await readListing(getRouterParam(event, "slug") ?? "")
  if (!listing) throw createError({ status: 404, message: "No such listing" })
  return listing
})
