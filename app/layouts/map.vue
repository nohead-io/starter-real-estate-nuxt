<script setup lang="ts">
// The map on the left third, at the window's full height, and the page on
// the rest: the homes for sale or to rent, a home, a neighbourhood. One map
// for all of them (app/composables/useMapView.ts). On phones and tablets the
// page has the screen, and a Map button opens the map over it, full screen.
const view = useMapView()
const route = useRoute()

/** Whether the map is open over the page (phones and tablets). */
const open = ref(false)
// Going to another page, such as a home from its tag, closes it.
watch(
  () => route.fullPath,
  () => (open.value = false)
)
const closeOnEscape = (event: KeyboardEvent) => {
  if (event.key === "Escape") open.value = false
}
onMounted(() => addEventListener("keydown", closeOnEscape))
onBeforeUnmount(() => removeEventListener("keydown", closeOnEscape))
</script>

<template>
  <div>
    <AppHeader />
    <!--
      On desktop the map is fixed to the window's left third and the page has
      the rest: fixed rather than sticky, so it stays put however short the
      page is (a sticky map scrolled when the list was short). The page comes
      first in the document, so the keyboard and screen readers reach it
      before the map's tags and controls.
    -->
    <div>
      <main class="min-w-0 px-4 pt-8 pb-24 sm:px-6 lg:ms-[33.3333%] lg:px-10 lg:pb-8">
        <slot />
      </main>
      <aside
        id="map"
        aria-label="Map"
        class="bg-elevated lg:fixed lg:start-0 lg:top-(--ui-header-height) lg:bottom-0 lg:block lg:w-1/3 lg:border-e lg:border-default"
        :class="open ? 'fixed inset-x-0 top-(--ui-header-height) bottom-0 z-40' : 'hidden'"
      >
        <ClientOnly>
          <ListingsMap
            :listings="view.listings"
            :single="view.single"
            :highlighted="view.highlighted"
            :keep-view="view.searchArea"
            @bounds="view.bounds = $event"
          />
        </ClientOnly>
        <div
          v-if="view.searchable"
          class="absolute start-3 top-3 rounded-md bg-default/95 px-3 py-2 shadow ring ring-default"
        >
          <UCheckbox v-model="view.searchArea" label="Search as I move the map" />
        </div>
      </aside>
    </div>
    <!-- Phones and tablets: the map's button, at the bottom, over the page and the open map. -->
    <UButton
      :label="open ? (view.single ? 'Back to the home' : 'List') : 'Map'"
      :icon="open ? 'i-lucide-list' : 'i-lucide-map'"
      color="neutral"
      size="lg"
      aria-controls="map"
      :aria-expanded="open"
      class="fixed left-1/2 z-50 -translate-x-1/2 rounded-full shadow-lg lg:hidden"
      :class="open ? 'bottom-12' : 'bottom-6'"
      @click="open = !open"
    />
  </div>
</template>
