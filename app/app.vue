<script setup lang="ts">
// The site's icons, each page's canonical address, and the share image for
// pages without a photo of their own (public/og.jpg): a home's or a
// neighbourhood's page shares its photo instead. Both need full addresses:
// the site's, set for builds that pre-render the pages, or else the request's.
const { siteUrl } = useRuntimeConfig().public
const origin = siteUrl ? new URL(siteUrl).origin : useRequestURL().origin
const route = useRoute()

useHead({
  htmlAttrs: { lang: "en-GB" },
  link: [
    // The page on the site's address, without the search's filters or a
    // trailing slash: with NUXT_PUBLIC_SITE_URL set, search engines take any
    // other copy (workers.dev, a preview) as this one.
    { rel: "canonical", href: computed(() => origin + route.path.replace(/(.)\/+$/, "$1")) },
    { rel: "icon", href: "/favicon.ico", sizes: "32x32" },
    { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
  ],
})
useSeoMeta({
  ogSiteName: "Sash & Brick",
  ogImage: {
    url: `${origin}/og.jpg`,
    width: 1200,
    height: 630,
    alt: "A home’s page on Sash & Brick: its photos, its price and a map of where it is",
  },
  twitterCard: "summary_large_image",
})
</script>

<template>
  <UApp>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
