<script setup lang="ts">
// The map layout's shape (app/layouts/map.vue) with a photo in the map's
// place, at the window's full height on the left third: the page's meta
// names it. On phones the photo goes above the content.
const route = useRoute()
const photo = computed(() => route.meta.photo)
</script>

<template>
  <div>
    <AppHeader />
    <!-- The photo fixed to the left third on desktop, as the map layout's map is. -->
    <div>
      <div
        class="relative h-56 border-b border-default bg-elevated sm:h-72 lg:fixed lg:start-0 lg:top-(--ui-header-height) lg:bottom-0 lg:h-auto lg:w-1/3 lg:border-e lg:border-b-0"
      >
        <img
          v-if="photo"
          :src="photo.src"
          :srcset="photo.srcset"
          sizes="(min-width: 1024px) 34vw, 100vw"
          :alt="photo.alt"
          fetchpriority="high"
          class="size-full object-cover"
          :style="{ objectPosition: photo.position }"
        />
      </div>
      <main class="min-w-0 px-4 py-8 sm:px-6 lg:ms-[33.3333%] lg:px-10">
        <slot />
      </main>
    </div>
  </div>
</template>
