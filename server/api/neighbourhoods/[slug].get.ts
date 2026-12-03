import { createError, defineEventHandler, getRouterParam } from "nuxt/server"

/** A neighbourhood, by slug, with its listings, newest first. */
export default defineEventHandler(async (event) => {
  const neighbourhood = await readNeighbourhood(getRouterParam(event, "slug") ?? "")
  if (!neighbourhood) throw createError({ status: 404, message: "No such neighbourhood" })
  return neighbourhood
})
