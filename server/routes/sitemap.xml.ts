import { defineEventHandler } from "nuxt/server"

/**
 * The sitemap, for search engines: the two lists, every home, every
 * neighbourhood and the about page, at this site's own address. Read from
 * Nohead when the site is built, and so rebuilt when content is published.
 */
export default defineEventHandler(async (event) => {
  const origin = siteOrigin(event)
  const [listings, neighbourhoods] = await Promise.all([readListings(), readNeighbourhoods()])
  const paths = [
    "/",
    "/rent",
    ...listings.map((listing) => `/listings/${listing.slug}`),
    "/neighbourhoods",
    ...neighbourhoods.map((neighbourhood) => `/neighbourhoods/${neighbourhood.slug}`),
    "/about",
  ]
  const urls = paths.map((path) => `  <url><loc>${escapeXml(origin + path)}</loc></url>`).join("\n")
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8" } })
})

function escapeXml(text: string) {
  return text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)
}
