import { defineEventHandler } from "nuxt/server"

/** Every page may be crawled; the sitemap is at this site's own address. */
export default defineEventHandler((event) => {
  const text = `User-agent: *\nAllow: /\n\nSitemap: ${siteOrigin(event)}/sitemap.xml\n`
  return new Response(text, { headers: { "content-type": "text/plain; charset=utf-8" } })
})
