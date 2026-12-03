<script setup lang="ts">
// The agency's story and what this site is: a made-up agency, built as a
// Nohead starter, and where to go next. An agency of your own has a story of
// its own: rewrite this page. The agents come from Nohead.
//
// The office photo (public/images/office-*.webp) is by insung yoon on
// Unsplash (unsplash.com/photos/6fA3wftnmGc), under the Unsplash License,
// turned black and white with a touch more contrast.
definePageMeta({
  layout: "photo",
  photo: {
    src: "/images/office-1200.webp",
    srcset: "/images/office-640.webp 640w, /images/office-1200.webp 1200w",
    alt: "An office with wall lights, a tall plant and wooden chairs around a small round table",
    // The phone's wide band keeps the plant and the chairs, below the middle.
    position: "50% 75%",
  },
})

const repository = "https://github.com/nohead-io/starter-real-estate-nuxt"
const docs = "https://docs.nohead.io"

const { data: agents } = await useFetch("/api/agents", { default: () => [] })

/** What the demo shows, each with where Nohead's docs explain it. */
const features = [
  {
    icon: "i-lucide-search",
    title: "Search and filters",
    text: "Type, neighbourhood, bedrooms, price and floor area, with Nohead’s public search: the homes of each type and neighbourhood counted as you choose.",
    link: { label: "Public search", to: `${docs}/guides/public-search` },
  },
  {
    icon: "i-lucide-map",
    title: "Search on the map",
    text: "Each home’s position is two number fields, so moving the map filters the homes by their range.",
  },
  {
    icon: "i-lucide-message-square",
    title: "Questions for the agents",
    text: "The form on a home’s page saves an unpublished inquiry with a key that can write and nothing else. On this demo, nobody answers them, and they’re deleted regularly.",
    link: { label: "API keys", to: `${docs}/guides/api-keys` },
  },
  {
    icon: "i-lucide-refresh-cw",
    title: "Rebuilt on publish",
    text: "Pages are built ahead from the content and served as files, and a webhook rebuilds them whenever an edit is published.",
    link: { label: "Webhooks", to: `${docs}/guides/webhooks` },
  },
  {
    icon: "i-lucide-image",
    title: "Every size from one upload",
    text: "Each photo is uploaded once, and Nohead’s image CDN serves every size and format the pages ask for.",
    link: { label: "Images", to: `${docs}/guides/images` },
  },
  {
    icon: "i-lucide-file-code",
    title: "The content model as code",
    text: "Listings, agents, neighbourhoods and inquiries are defined in a schema file that the CLI pushes to a project.",
    link: { label: "Schema as code", to: `${docs}/guides/schema-as-code` },
  },
]

useSeoMeta({
  title: "About · Sash & Brick",
  description: "Sash & Brick is a made-up London estate agency: a starter site for Nohead, built with Nuxt.",
})
</script>

<template>
  <div class="@container max-w-5xl">
    <!-- Held to a readable width on wide screens, beside the photo. -->
    <section>
      <h1 class="text-4xl font-semibold text-balance text-highlighted">About Sash & Brick</h1>
      <p class="mt-6 max-w-2xl text-lg text-pretty text-muted">
        Sash & Brick sells and lets homes in six neighbourhoods of north, east and south-east London, from
        Stoke Newington to Greenwich: Victorian terraces, Georgian squares, warehouse flats and the odd
        penthouse.
      </p>
      <p class="mt-4 max-w-2xl text-lg text-pretty text-muted">
        The agency started in 2014 in two rooms above a bakery, and its three agents still work from there,
        looking after each home from the first viewing to the keys.
      </p>
    </section>

    <section v-if="agents.length" aria-labelledby="agents" class="mt-4 sm:mt-6 lg:mt-10">
      <h2 id="agents" class="text-2xl font-semibold text-highlighted">The agents</h2>
      <!-- One per row, photo beside the text, until all three fit across with photos above. -->
      <ul class="mt-8 grid gap-x-8 gap-y-8 @4xl:grid-cols-3">
        <li v-for="agent in agents" :key="agent.slug" class="flex gap-4 @4xl:flex-col">
          <NuxtImg
            v-if="agent.photo"
            :src="agent.photo.url"
            :alt="agent.photo.alt"
            width="112"
            height="112"
            fit="cover"
            format="webp"
            loading="lazy"
            :class="PORTRAIT"
            class="size-24 shrink-0 sm:size-28"
          />
          <div class="min-w-0">
            <h3 class="font-semibold text-highlighted">{{ agent.name }}</h3>
            <p class="mt-1 max-w-prose text-sm text-pretty text-muted">{{ agent.bio }}</p>
            <AgentContact :phone="agent.phone" :email="agent.email" class="mt-3" />
          </div>
        </li>
      </ul>
    </section>

    <section aria-labelledby="made-up" class="mt-4 rounded-xl bg-elevated/60 p-6 sm:mt-6 sm:p-10 lg:mt-10">
      <div class="max-w-2xl">
        <h2 id="made-up" class="text-2xl font-semibold text-balance text-highlighted">
          This site is made up
        </h2>
        <p class="mt-4 text-lg text-pretty text-muted">
          Sash & Brick, its agents and its homes are invented, to show what a property site built on Nohead
          looks like. The neighbourhoods are real; the addresses stop at the street. The listings, agents and
          neighbourhoods live in a Nohead project, and Nuxt serves the site on Cloudflare.
        </p>
      </div>
      <ul class="mt-10 grid gap-x-10 gap-y-8 @xl:grid-cols-2 @4xl:grid-cols-3">
        <li v-for="feature in features" :key="feature.title">
          <UIcon :name="feature.icon" class="size-5 text-primary" />
          <h3 class="mt-3 font-semibold text-highlighted">{{ feature.title }}</h3>
          <p class="mt-1 text-pretty text-muted">{{ feature.text }}</p>
          <ULink
            v-if="feature.link"
            :to="feature.link.to"
            target="_blank"
            class="mt-2 inline-block text-sm font-medium text-primary underline underline-offset-4"
          >
            {{ feature.link.label }} in the docs<span class="sr-only"> (opens in a new tab)</span>
          </ULink>
        </li>
      </ul>
    </section>

    <!-- One card in two divided cells, as a home's facts are; each cell's links sit on its bottom edge. Links leaving the site open in a new tab. -->
    <section
      class="mt-4 grid gap-px overflow-hidden rounded-xl bg-(--ui-border) ring ring-default sm:mt-6 lg:mt-10 @2xl:grid-cols-2"
    >
      <div class="flex flex-col bg-default p-6 sm:p-8">
        <h2 class="text-2xl font-semibold text-highlighted">Make it yours</h2>
        <p class="mt-3 max-w-md text-pretty text-muted">
          Clone the starter, connect it to your own Nohead project, and replace the homes with yours.
          Publishing a listing refreshes the site.
        </p>
        <div class="mt-auto flex flex-wrap items-center gap-4 pt-6">
          <UButton :to="repository" target="_blank" size="lg" trailing-icon="i-lucide-chevron-right"
            >Use this starter<span class="sr-only"> (opens in a new tab)</span></UButton
          >
          <ULink
            :to="repository"
            target="_blank"
            class="text-sm font-medium text-primary underline underline-offset-4"
            >View on GitHub<span class="sr-only"> (opens in a new tab)</span></ULink
          >
        </div>
      </div>
      <div class="flex flex-col bg-default p-6 sm:p-8">
        <h2 class="text-2xl font-semibold text-highlighted">What is Nohead?</h2>
        <p class="mt-3 max-w-md text-pretty text-muted">
          Design your content model, edit and publish in a shared editor, and read it anywhere through the API
          and SDKs.
        </p>
        <div class="mt-auto flex flex-wrap items-center gap-4 pt-6">
          <UButton to="https://nohead.io" target="_blank" size="lg" color="neutral" variant="outline"
            >Visit nohead.io<span class="sr-only"> (opens in a new tab)</span></UButton
          >
          <ULink
            :to="docs"
            target="_blank"
            class="text-sm font-medium text-primary underline underline-offset-4"
            >Read the docs<span class="sr-only"> (opens in a new tab)</span></ULink
          >
        </div>
      </div>
    </section>
  </div>
</template>
