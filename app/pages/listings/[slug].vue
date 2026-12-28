<script setup lang="ts">
definePageMeta({ layout: "map", middleware: "listing-deal" })

const route = useRoute("listings-slug")
const { data: listing, error } = await useFetch(`/api/listings/${route.params.slug}`)
// The list it's in, for the header (the server notes it first: app/middleware/listing-deal.ts).
useState<"Sale" | "Rent" | undefined>("listing-deal").value = listing.value?.deal
// A 404 only for a home that isn't listed: a read that failed keeps its own status.
if (!listing.value) {
  const status = error.value?.status ?? 500
  throw createError({ status, message: status === 404 ? "No such listing" : undefined, fatal: true })
}

const home = listing.value
// The price is in the heading; these are the home itself.
const facts = [
  {
    label: "Type",
    value: home.type,
    icon: home.type === "House" || home.type === "Townhouse" ? "i-lucide-house" : "i-lucide-building-2",
  },
  {
    label: "Bedrooms",
    value: home.bedrooms === 0 ? "Studio" : String(home.bedrooms),
    icon: "i-lucide-bed-double",
  },
  { label: "Bathrooms", value: String(home.bathrooms), icon: "i-lucide-bath" },
  { label: "Floor area", value: `${home.floorArea} m²`, icon: "i-lucide-ruler-dimension-line" },
]

// Asked in the browser, not when the page is built (server/api/inquiries.get.ts).
const { data: questions } = useFetch("/api/inquiries", { server: false, lazy: true })

const agentFirstName = home.agent?.name.split(" ")[0] ?? "the agent"

// The map beside the page flies to the home.
showOnMap([{ slug: home.slug, lat: home.lat, lng: home.lng, label: shortPriceOf(home), title: home.title }], {
  single: true,
})

useSeoMeta({
  title: `${home.title} · Sash & Brick`,
  description: home.summary,
  ogTitle: home.title,
  ogDescription: home.summary,
  ogImage: home.cover && {
    url: home.cover.url,
    width: home.cover.width,
    height: home.cover.height,
    alt: home.cover.alt,
  },
})
</script>

<template>
  <div class="@container">
    <UBreadcrumb
      :items="[
        home.deal === 'Rent' ? { label: 'To rent', to: '/rent' } : { label: 'For sale', to: '/' },
        // Links back, not this page: Nuxt UI marks the last item current otherwise.
        { label: home.neighbourhood, to: `/neighbourhoods/${home.neighbourhoodSlug}`, active: false },
      ]"
    />
    <div class="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
      <h1 class="text-2xl font-semibold text-balance text-highlighted sm:text-3xl">{{ home.title }}</h1>
      <p class="text-2xl font-semibold">{{ priceOf(home) }}</p>
    </div>
    <p class="mt-1 text-muted">{{ home.address }}</p>

    <PhotoGallery :photos="home.photos" :title="home.title" class="mt-6" />

    <!-- The gallery's columns and gap (PhotoGallery.vue), so the facts end under the large photo and the card starts under the small ones. -->
    <div class="mt-10 grid grid-cols-1 gap-y-10 @4xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @4xl:gap-x-2">
      <div>
        <!-- Nohead escapes every text and attribute in rich text's HTML. -->
        <!-- eslint-disable vue/no-v-html -->
        <div
          class="max-w-2xl space-y-4 text-pretty @4xl:pe-8 [&_h3]:pt-4 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-highlighted [&_li]:ps-1 [&_li]:marker:text-primary [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:ps-5"
          v-html="home.description"
        />
        <!-- eslint-enable vue/no-v-html -->
      </div>

      <!--
        The facts and the agent: side by side above the description, then,
        once there's room for a sidebar, stacked beside it and staying in view.
      -->
      <aside
        class="order-first grid grid-cols-[minmax(0,1fr)] content-start gap-5 @xl:grid-cols-2 @4xl:sticky @4xl:top-[calc(var(--ui-header-height)+2rem)] @4xl:order-none @4xl:grid-cols-[minmax(0,1fr)] @4xl:self-start"
      >
        <!-- Divided cells (the gaps show the border colour behind them): two across, one at large text sizes. -->
        <dl
          class="grid grid-cols-[repeat(auto-fill,minmax(max(8rem,calc(50%_-_1px)),1fr))] gap-px overflow-hidden rounded-lg bg-(--ui-border) outline -outline-offset-1 outline-(--ui-border)"
        >
          <div v-for="fact in facts" :key="fact.label" class="flex flex-col bg-default p-5">
            <dt class="text-sm text-muted">{{ fact.label }}</dt>
            <dd class="mt-2 flex items-center gap-2 text-lg font-semibold text-highlighted">
              <UIcon :name="fact.icon" class="size-5 shrink-0 text-primary" aria-hidden="true" />
              {{ fact.value }}
            </dd>
          </div>
        </dl>
        <div v-if="home.agent" class="rounded-lg p-5 outline -outline-offset-1 outline-(--ui-border)">
          <div class="flex items-center gap-4">
            <NuxtImg
              v-if="home.agent.photo"
              :src="home.agent.photo.url"
              :alt="home.agent.photo.alt"
              width="64"
              height="64"
              fit="cover"
              format="webp"
              :class="PORTRAIT"
              class="size-16"
            />
            <div>
              <p class="text-sm text-muted">The agent for this home</p>
              <p class="font-semibold text-highlighted">{{ home.agent.name }}</p>
            </div>
          </div>
          <AgentContact :phone="home.agent.phone" :email="home.agent.email" class="mt-4" />
          <!--
            The message form opens in a dialog, so the card stays short beside
            the description. Its button keeps its room until the site has said
            whether it takes questions.
          -->
          <UModal
            v-if="questions?.open !== false"
            :title="`Message ${agentFirstName}`"
            :description="home.title"
            :ui="{ content: 'max-w-md' }"
          >
            <UButton
              :label="`Message ${agentFirstName}`"
              icon="i-lucide-message-square"
              size="lg"
              block
              class="mt-5"
              :class="{ invisible: !questions }"
            />
            <template #body>
              <InquiryForm :listing="home.slug" :agent="agentFirstName" />
            </template>
          </UModal>
        </div>
      </aside>
    </div>

    <!--
      A home's page is often the first a visitor sees, from a shared link: it
      ends saying the agency is made up. Delete it for your own site.
    -->
    <div class="mt-16 border-t border-default pt-6">
      <p class="max-w-2xl text-sm text-pretty text-muted">
        Sash & Brick and its homes are made up: this site is a demo of
        <ULink to="https://nohead.io" target="_blank" class="text-highlighted underline underline-offset-4"
          >Nohead’s<span class="sr-only"> (opens in a new tab)</span></ULink
        >
        real estate starter.
        <ULink to="/about" class="text-highlighted underline underline-offset-4">About this site</ULink>
      </p>
    </div>
  </div>
</template>
