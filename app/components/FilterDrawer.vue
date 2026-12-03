<script setup lang="ts">
// The filters on a phone: a drawer from the bottom with every filter
// (FilterFields), and a button saying how many homes they leave. It sits in
// ListingSearch's InstantSearch, whose own (hidden) widgets keep the
// filters while it's closed.
import { AisStats } from "vue-instantsearch/vue3/es"

defineProps<{
  bounds: { price: [number, number]; area: [number, number] }
  priceStep: number
  formatPrice: (price: number) => string
  formatArea: (area: number) => string
  setRange: (key: "price" | "size", range: { min?: number; max?: number }) => void
  options: { types: string[]; areas: string[] }
  mostBedrooms?: number
  /** Whether a filter is chosen, for Clear filters. */
  filtered: boolean
}>()

const open = defineModel<boolean>("open", { default: false })
const emit = defineEmits<{ clear: [] }>()

const homes = (count: number) => (count === 1 ? "Show 1 home" : `Show ${count} homes`)
</script>

<template>
  <!--
    The title is for screen readers only: the drawer opens from the Filters
    button, so on screen the filters start under the handle. The drawer
    scrolls as a whole, with "Show N homes" after the last filter: each
    filter changes the list as it's chosen, so the button only closes the
    drawer. The filters fade out under the handle as they scroll up (over
    the drawer's top padding, so at rest nothing fades).
  -->
  <UDrawer
    v-model:open="open"
    title="Filters"
    :ui="{
      header: 'sr-only',
      container: '[mask-image:linear-gradient(transparent,#000_1rem)]',
      footer: '-mx-4 flex-row items-center border-t border-default px-4 pt-4',
    }"
  >
    <template #body>
      <FilterFields
        :bounds="bounds"
        :price-step="priceStep"
        :format-price="formatPrice"
        :format-area="formatArea"
        :set-range="setRange"
        :options="options"
        :most-bedrooms="mostBedrooms"
      />
    </template>

    <template #footer>
      <UButton
        v-if="filtered"
        label="Clear filters"
        variant="link"
        class="-ms-2.5 font-medium underline underline-offset-4"
        @click="emit('clear')"
      />
      <AisStats class="ms-auto">
        <template #default="{ nbHits }">
          <UButton :label="homes(nbHits)" size="lg" @click="open = false" />
        </template>
      </AisStats>
    </template>
  </UDrawer>
</template>
