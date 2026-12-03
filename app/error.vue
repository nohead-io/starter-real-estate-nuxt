<script setup lang="ts">
import type { NuxtError } from "#app"

// The site's page for an address it can't show (a sold home's old link,
// a mistyped one) and for its own errors, in the site's plain layout: a
// missing home's address would otherwise get an empty map.
const props = defineProps<{ error: NuxtError }>()
const route = useRoute()

const page = computed(() => {
  const path = route.path
  if (props.error.status !== 404) {
    return {
      title: "Something went wrong",
      text: "This page couldn’t be shown. Try again in a moment.",
      link: { label: "Go to the homes for sale", to: "/" },
    }
  }
  if (path.startsWith("/listings/")) {
    return {
      title: "This home isn’t listed",
      text: "It may have been sold or let.",
      link: { label: "See homes for sale", to: "/" },
    }
  }
  if (path.startsWith("/neighbourhoods/")) {
    return {
      title: "No neighbourhood here",
      text: "Sash & Brick sells and lets in six parts of London.",
      link: { label: "See all neighbourhoods", to: "/neighbourhoods" },
    }
  }
  return {
    title: "Page not found",
    text: "There’s nothing at this address.",
    link: { label: "See homes for sale", to: "/" },
  }
})

useSeoMeta({ title: () => `${page.value.title} · Sash & Brick` })
</script>

<template>
  <UApp>
    <NuxtLayout name="default">
      <UContainer class="py-24">
        <h1 class="text-2xl font-semibold text-balance text-highlighted sm:text-3xl">{{ page.title }}</h1>
        <p class="mt-3 text-lg text-muted">{{ page.text }}</p>
        <UButton :label="page.link.label" class="mt-8" @click="clearError({ redirect: page.link.to })" />
      </UContainer>
    </NuxtLayout>
  </UApp>
</template>
