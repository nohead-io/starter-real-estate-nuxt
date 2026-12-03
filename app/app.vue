<script setup lang="ts">
// The site's icons, and the share image for pages without a photo of their
// own (public/og.jpg): a home's or a neighbourhood's page shares its photo
// instead. Link previews need the image's full address.
const origin = useRequestURL().origin

useHead({
  htmlAttrs: { lang: "en-GB" },
  link: [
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
