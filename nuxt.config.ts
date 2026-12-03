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

  // Icons are bundled with the server, not fetched from Iconify's API.
  icon: {
    serverBundle: { collections: ["lucide"] },
  },

  // Images come from Nohead's image CDN, which resizes each asset by its
  // address (app/providers/nohead.ts).
  image: {
    provider: "nohead",
    providers: {
      nohead: { provider: "~/providers/nohead.ts" },
    },
  },

  // No other site can show these pages in a frame (and trick a click on
  // them), and browsers take each page's type as it's declared. (Workers
  // serve the built assets themselves, without these rules.)
  routeRules: {
    "/**": { headers: { "X-Frame-Options": "DENY", "X-Content-Type-Options": "nosniff" } },
  },

  // Rendered on Cloudflare Workers (wrangler.jsonc).
  nitro: {
    preset: "cloudflare_module",
  },
})
