import { getRequestURL, useRuntimeConfig, type RequestEvent } from "nuxt/server"

/**
 * This site's own address, such as https://example.com, for the sitemap and
 * robots.txt: NUXT_PUBLIC_SITE_URL when it's set, as builds that pre-render
 * the pages need it. Otherwise the request's: on Workers, Nitro hands each
 * request on by its path, which loses its https, so the protocol comes from
 * Cloudflare's X-Forwarded-Proto.
 */
export function siteOrigin(event: RequestEvent) {
  const { siteUrl } = useRuntimeConfig().public
  return siteUrl ? new URL(siteUrl).origin : getRequestURL(event, { xForwardedProto: true }).origin
}
