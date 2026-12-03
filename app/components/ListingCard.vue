<script setup lang="ts">
import type { ListingCard } from "#shared/types/listing"

const props = defineProps<{
  listing: ListingCard
  /** Load the cover now, not as it nears the view. */
  eager?: boolean
  /** Load the cover before the page's other images: the first card. */
  priority?: boolean
  /** The title's heading level: 3 under a page's own h2. */
  level?: 2 | 3
}>()

// Pointing at a card, or tabbing to it, makes its tag stand out on the map.
const mapView = useMapView()
const highlight = (on: boolean) => {
  if (on) mapView.value.highlighted = props.listing.slug
  else if (mapView.value.highlighted === props.listing.slug) mapView.value.highlighted = undefined
}
</script>

<template>
  <article
    class="group relative"
    @mouseenter="highlight(true)"
    @mouseleave="highlight(false)"
    @focusin="highlight(true)"
    @focusout="highlight(false)"
  >
    <div v-if="listing.cover" :class="PHOTO_FRAME" class="aspect-3/2">
      <NuxtImg
        :src="listing.cover.url"
        :alt="listing.cover.alt"
        v-bind="CARD_IMAGE"
        :loading="eager ? 'eager' : 'lazy'"
        :fetchpriority="priority ? 'high' : undefined"
        :class="PHOTO_ZOOM"
        class="size-full object-cover"
      />
    </div>
    <!-- No sale or rent badge: lists hold one or the other, and a rent says "a month". -->
    <p class="mt-3 font-semibold">{{ priceOf(listing) }}</p>
    <!--
      One line, cut with an ellipsis; the full title is in the tooltip, and the
      link's name. Its inline size is contained so a long title can't widen the
      card (or a grid column) to fit it: it's cut instead.
    -->
    <component
      :is="`h${level ?? 2}`"
      class="mt-1 truncate text-base text-highlighted contain-inline-size"
      :title="listing.title"
    >
      <NuxtLink
        :to="`/listings/${listing.slug}`"
        class="underline-offset-2 group-hover:underline after:absolute after:inset-0"
      >
        {{ listing.title }}
      </NuxtLink>
    </component>
    <!-- A long word, such as a neighbourhood's name, breaks rather than overflow. -->
    <p class="mt-1 text-sm wrap-anywhere text-muted">
      {{ bedroomsOf(listing.bedrooms) }} · {{ listing.floorArea }} m² · {{ listing.neighbourhood }}
    </p>
  </article>
</template>
