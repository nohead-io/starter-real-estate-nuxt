// Pages are pre-rendered when the build can read Nohead, with a site key
// (NOHEAD_API_KEY). A build without one, such as CI's, pre-renders nothing,
// and the Worker renders every page instead.
const prerender = Boolean(process.env.NOHEAD_API_KEY)

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["@nuxt/eslint", "@nuxt/image", "@nuxt/ui", "@nuxtjs/turnstile"],
  css: ["~/assets/css/main.css"],

  // Nuxt 5's defaults already: typed pages and $fetch, case-sensitive routes.
  future: { compatibilityVersion: 5 },
  compatibilityDate: "2026-11-25",

  // Nuxt 5's defaults compile Vue's Options API out; Vue InstantSearch's
  // components are written with it.
  vue: { optionsApi: true },

  // The seed script is type-checked with nuxt.config, as Node code.
  typescript: {
    nodeTsConfig: { include: ["../scripts/**/*"], compilerOptions: { types: ["node"] } },
  },

  // Icons are bundled with the server, not fetched from Iconify's API, and
  // the ones the pages use with the client, found by scanning the code: an
  // icon named at runtime, out of the scan's sight, is listed. Any other
  // would be fetched from the Worker.
  icon: {
    serverBundle: { collections: ["lucide"] },
    clientBundle: { scan: true, icons: ["lucide:list"] },
  },

  // Images come from Nohead's image CDN, which resizes each asset by its
  // address (app/providers/nohead.ts).
  image: {
    provider: "nohead",
    providers: {
      nohead: { provider: "~/providers/nohead.ts" },
    },
  },

  // The site's address, for canonical links, share images, the sitemap and
  // robots.txt: a pre-rendered page has no request to read it from.
  runtimeConfig: {
    public: { siteUrl: "" },
  },

  // No other site can show the pages in a frame (and trick a click on them),
  // and browsers take each page's type as it's declared. Nitro writes these
  // into the build's _headers too, for the pages served as files.
  routeRules: {
    "/**": { headers: { "X-Frame-Options": "DENY", "X-Content-Type-Options": "nosniff" } },
  },

  // On Cloudflare Workers (wrangler.jsonc): every page reachable by links from
  // the home page is pre-rendered, with the data it read, and served as a
  // file. The Worker renders the rest, such as a home published
  // since the last build, and takes the question form's messages.
  nitro: {
    preset: "cloudflare_module",
    prerender: {
      crawlLinks: prerender,
      routes: prerender ? ["/", "/sitemap.xml", "/robots.txt"] : [],
      // A page that fails to render fails the build, rather than going missing.
      failOnError: true,
    },
  },

  hooks: {
    // Pre-rendered pages link to themselves by the site's address.
    "prerender:routes"() {
      if (prerender && !URL.parse(process.env.NUXT_PUBLIC_SITE_URL ?? "")?.protocol.startsWith("http")) {
        throw new Error(
          "NUXT_PUBLIC_SITE_URL isn't the site's address: pre-rendered pages need it, such as https://example.com."
        )
      }
    },
  },
})
