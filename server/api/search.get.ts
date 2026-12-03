import { createError, defineEventHandler } from "nuxt/server"

/**
 * The listings' public search: the search token (public, so it can go in the
 * page) and the listings' search index name, read with the site's key, which
 * needs the schema:read scope for it.
 */
export default defineEventHandler(async () => {
  const token = process.env.NOHEAD_SEARCH_TOKEN
  if (!token) {
    throw createError({
      status: 500,
      message: "NOHEAD_SEARCH_TOKEN isn't set: create a search token in Nohead.",
    })
  }
  return { token, index: await readSearchIndex() }
})
