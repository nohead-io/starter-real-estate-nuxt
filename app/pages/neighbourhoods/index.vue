<script setup lang="ts">
const { data: neighbourhoods } = await useFetch("/api/neighbourhoods", { default: () => [] })

useSeoMeta({
  title: "Neighbourhoods · Sash & Brick",
  description: "The parts of London Sash & Brick sells and lets homes in.",
})
</script>

<template>
  <UContainer class="py-10">
    <h1 class="text-2xl font-semibold text-highlighted sm:text-3xl">Neighbourhoods</h1>
    <ul class="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
      <li v-for="(neighbourhood, index) in neighbourhoods" :key="neighbourhood.slug" class="group relative">
        <div v-if="neighbourhood.photo" :class="PHOTO_FRAME" class="aspect-3/2">
          <NuxtImg
            :src="neighbourhood.photo.url"
            :alt="neighbourhood.photo.alt"
            width="600"
            height="400"
            fit="cover"
            format="webp"
            sizes="100vw sm:50vw lg:400px"
            :loading="index === 0 ? 'eager' : 'lazy'"
            :class="PHOTO_ZOOM"
            class="size-full object-cover"
          />
        </div>
        <h2 class="mt-3 font-semibold text-highlighted">
          <NuxtLink
            :to="`/neighbourhoods/${neighbourhood.slug}`"
            class="underline-offset-2 group-hover:underline after:absolute after:inset-0"
          >
            {{ neighbourhood.name }}
          </NuxtLink>
        </h2>
        <p class="mt-1 text-sm text-pretty text-muted">{{ neighbourhood.summary }}</p>
      </li>
    </ul>
  </UContainer>
</template>
