import { defineEventHandler } from "nuxt/server"

/**
 * The listings' public search: the search token (public, so it can go in the
 * page) and the listings' search index name, read with the site's key, which
 * needs the schema:read scope for it. Null without a token: the pages then list
 * the homes with no search.
 */
export default defineEventHandler(async () => {
  const token = process.env.NOHEAD_SEARCH_TOKEN
  return { search: token ? { token, index: await readSearchIndex() } : null }
})
