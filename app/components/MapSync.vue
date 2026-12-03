<script setup lang="ts">
// Puts search's hits on the map beside the list (useMapView). Renders nothing.
import type { ListingHit } from "~/utils/search"

const props = defineProps<{ hits: ListingHit[] }>()

showOnMap(
  () =>
    props.hits.map((hit) => ({
      slug: hit.data.slug,
      lat: hit.data.lat,
      lng: hit.data.lng,
      label: shortPriceOf(hit.data),
      title: hit.data.title,
    })),
  { searchable: true }
)
</script>

<template>
  <span hidden />
</template>
