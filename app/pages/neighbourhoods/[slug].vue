<script setup lang="ts">
definePageMeta({ layout: "map" })

const route = useRoute("neighbourhoods-slug")
const { data, error } = await useFetch(`/api/neighbourhoods/${route.params.slug}`)
// A 404 only for a place that isn't there: a read that failed keeps its own status.
if (!data.value) {
  const status = error.value?.status ?? 500
  throw createError({ status, message: status === 404 ? "No such neighbourhood" : undefined, fatal: true })
}

const { neighbourhood, listings } = data.value
showOnMap(
  listings.map((listing) => ({
    slug: listing.slug,
    lat: listing.lat,
    lng: listing.lng,
    label: shortPriceOf(listing),
    title: listing.title,
  }))
)

useSeoMeta({
  title: `Homes in ${neighbourhood.name} · Sash & Brick`,
  description: neighbourhood.summary,
  ogTitle: `Homes in ${neighbourhood.name}`,
  ogDescription: neighbourhood.summary,
  ogImage: neighbourhood.photo && {
    url: neighbourhood.photo.url,
    width: neighbourhood.photo.width,
    height: neighbourhood.photo.height,
    alt: neighbourhood.photo.alt,
  },
})
</script>

<template>
  <div class="@container">
    <!-- The photo to the pane's edges, darkened towards the bottom, where the text sits. -->
    <header
      class="relative -mx-4 -mt-8 flex min-h-80 items-end overflow-hidden bg-elevated sm:-mx-6 lg:-mx-10 lg:min-h-104"
    >
      <NuxtImg
        v-if="neighbourhood.photo"
        :src="neighbourhood.photo.url"
        :alt="neighbourhood.photo.alt"
        width="1600"
        height="800"
        fit="cover"
        format="webp"
        sizes="100vw lg:67vw"
        loading="eager"
        fetchpriority="high"
        class="absolute inset-0 size-full object-cover"
      />
      <div class="absolute inset-0 bg-linear-to-t from-black/80 via-black/35 to-black/0" aria-hidden="true" />
      <div class="relative w-full px-4 pt-24 pb-8 sm:px-6 lg:px-10">
        <UBreadcrumb
          :items="[{ label: 'Neighbourhoods', to: '/neighbourhoods', active: false }]"
          :ui="{ link: 'text-white/85 hover:text-white' }"
        />
        <h1 class="mt-2 text-4xl font-semibold text-balance text-white lg:text-5xl">
          {{ neighbourhood.name }}
        </h1>
        <p class="mt-3 max-w-xl text-lg text-pretty text-white/90">{{ neighbourhood.summary }}</p>
      </div>
    </header>
    <h2 class="mt-12 text-xl font-semibold text-highlighted">
      {{ listings.length === 1 ? "1 home" : `${listings.length} homes` }} in {{ neighbourhood.name }}
    </h2>
    <ul class="mt-6 grid gap-x-6 gap-y-10 @xl:grid-cols-2 @5xl:grid-cols-3">
      <li v-for="listing in listings" :key="listing.slug">
        <ListingCard :listing="listing" :level="3" />
      </li>
    </ul>
  </div>
</template>
