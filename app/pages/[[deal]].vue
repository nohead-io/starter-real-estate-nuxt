<script setup lang="ts">
// Homes for sale at /, to rent at /rent: one route. Any other first segment
// is a 404.
definePageMeta({
  layout: "map",
  validate: (route) => {
    const { deal } = route.params as { deal?: string }
    return !deal || deal === "rent"
  },
})

const route = useRoute("deal")
const deal = computed(() => (route.params.deal === "rent" ? "Rent" : "Sale"))

const { data: listings, error } = await useFetch("/api/listings", { query: { deal }, default: () => [] })
// A read that failed is an error page, not "0 homes".
if (error.value) throw createError({ status: error.value.status ?? 500, fatal: true })

showOnMap(() =>
  listings.value.map((listing) => ({
    slug: listing.slug,
    lat: listing.lat,
    lng: listing.lng,
    label: shortPriceOf(listing),
    title: listing.title,
  }))
)

const heading = computed(() =>
  deal.value === "Sale" ? "Homes for sale in London" : "Homes to rent in London"
)
useSeoMeta({
  title: () => `${heading.value} · Sash & Brick`,
  description: () =>
    deal.value === "Sale"
      ? "Houses and flats for sale in north, east and south-east London."
      : "Houses and flats to rent in north, east and south-east London.",
})
</script>

<template>
  <div>
    <h1 class="text-2xl font-semibold text-highlighted sm:text-3xl">{{ heading }}</h1>
    <div class="@container mt-6">
      <p class="text-sm text-muted">
        {{ listings.length === 1 ? "1 home" : `${listings.length} homes` }}
      </p>
      <ul class="mt-2 grid gap-x-6 gap-y-10 @xl:grid-cols-2 @5xl:grid-cols-3">
        <li v-for="(listing, index) in listings" :key="listing.slug">
          <ListingCard :listing="listing" :eager="index === 0" :priority="index === 0" />
        </li>
      </ul>
    </div>
  </div>
</template>
