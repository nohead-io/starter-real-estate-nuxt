<script setup lang="ts">
// Homes for sale at /, to rent at /rent: one route, so switching keeps the
// search and the map, under a fixed key (each address would remount them).
// Any other first segment is a 404.
definePageMeta({
  layout: "map",
  key: "listings",
  validate: (route) => {
    const { deal } = route.params as { deal?: string }
    return !deal || deal === "rent"
  },
})

const route = useRoute("deal")
const deal = computed(() => (route.params.deal === "rent" ? "Rent" : "Sale"))
/** Whether search has answered in the browser: until then the page shows the server's list. */
const ready = ref(false)
// A new deal searches all of London again; search itself stays, and follows the address.
watch(deal, () => (mapView.value.searchArea = false))

const headingElement = useTemplateRef<HTMLElement>("heading-element")
/** After Clear, focus goes to the heading: the button it was on is gone, and the next Tab reaches the search box. */
async function cleared() {
  await nextTick()
  headingElement.value?.focus()
}

const [{ data: listings, error }, { data: found }] = await Promise.all([
  useFetch("/api/listings", { query: { deal }, default: () => [] }),
  useFetch("/api/search"),
])
/** The search's token and index, or nothing without a token: the page is then the list and the map. */
const search = computed(() => found.value?.search)
// A read that failed is an error page, not "0 homes": on arrival, and when the
// visitor switches between the lists, which keeps the page.
const failure = () => createError({ status: error.value?.status ?? 500, fatal: true })
if (error.value) throw failure()
watch(error, (failed) => {
  if (failed) showError(failure())
})

/** The deal of the homes on screen: the heading changes with the list, not before it. */
const shownDeal = ref(deal.value)

// Until search answers, the map shows the listings as the server read them; then search's hits (MapSync).
const mapView = useMapView()
watch(
  [listings, ready],
  () => {
    if (ready.value) return
    shownDeal.value = deal.value
    mapView.value.listings = listings.value.map((listing) => ({
      slug: listing.slug,
      lat: listing.lat,
      lng: listing.lng,
      label: shortPriceOf(listing),
      title: listing.title,
    }))
    mapView.value.single = false
    mapView.value.searchable = false
  },
  { immediate: true }
)

/** The sliders' ends: the deal's lowest and highest price and floor area, rounded outwards. */
/** Every type and neighbourhood the deal's homes have, for the filters (those with none left show disabled). */
const options = computed(() => ({
  types: [...new Set(listings.value.map((listing) => listing.type))],
  areas: [...new Set(listings.value.map((listing) => listing.neighbourhood))],
}))

/** What the address has chosen, for the page's own list to draw the bar as search will (ListingSearch). */
const filterCount = computed(
  () => ["type", "area", "beds", "price", "size"].filter((key) => key in route.query).length
)
const searched = computed(() => "q" in route.query || filterCount.value > 0)
const SORT_LABELS: Record<string, string> = {
  "price-asc": "Lowest price",
  "price-desc": "Highest price",
  "size-desc": "Largest",
}
const sortLabel = computed(() => SORT_LABELS[String(route.query.sort)] ?? "Newest")

const bounds = computed(() => {
  const step = deal.value === "Sale" ? 25_000 : 50
  const prices = listings.value.map((listing) => listing.price)
  const areas = listings.value.map((listing) => listing.floorArea)
  const down = (value: number, by: number) => Math.floor(value / by) * by
  const up = (value: number, by: number) => Math.ceil(value / by) * by
  return {
    price: [down(Math.min(...prices, Infinity), step), up(Math.max(...prices, 0), step)] as [number, number],
    area: [down(Math.min(...areas, Infinity), 5), up(Math.max(...areas, 0), 5)] as [number, number],
  }
})

/** Search has put a set of results on screen: it takes over from the server's list. */
function showing(shown: "Sale" | "Rent") {
  shownDeal.value = shown
  ready.value = true
}
const heading = computed(() =>
  shownDeal.value === "Sale" ? "Homes for sale in London" : "Homes to rent in London"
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
    <h1
      ref="heading-element"
      tabindex="-1"
      class="text-2xl font-semibold text-highlighted focus:outline-none sm:text-3xl"
    >
      {{ heading }}
    </h1>
    <div class="relative mt-6">
      <ClientOnly>
        <ListingSearch
          v-if="search && listings.length"
          :deal="deal"
          :token="search.token"
          :index="search.index"
          :bounds="bounds"
          :options="options"
          :class="{ 'invisible absolute inset-x-0 top-0': !ready }"
          @shown="showing"
          @clear="cleared"
        />
      </ClientOnly>
      <!--
        Until search answers in the browser, and without JavaScript: the
        listings as the server read them, under the filters as they'll be
        (inert, so they take the same room). Without a search token, the
        listings alone.
      -->
      <div v-if="!ready">
        <div v-if="search" class="@container" inert aria-hidden="true">
          <div class="flex flex-wrap items-center gap-2 @xl:flex-nowrap">
            <UInput
              :model-value="typeof route.query.q === 'string' ? route.query.q : ''"
              icon="i-lucide-search"
              size="lg"
              :ui="{ leadingIcon: 'size-4' }"
              placeholder="Street, area or feature"
              class="w-full @xl:max-w-sm"
            />
            <div class="flex w-full shrink-0 items-center gap-4 @xl:w-auto">
              <UButton
                :label="filterCount ? `Filters · ${filterCount}` : 'Filters'"
                icon="i-lucide-sliders-horizontal"
                trailing-icon="i-lucide-chevron-down"
                :ui="{ leadingIcon: 'size-4', trailingIcon: 'max-md:hidden' }"
                color="neutral"
                variant="outline"
                size="lg"
                class="flex-1 justify-center @xl:flex-none"
              />
              <UButton
                v-if="searched"
                label="Clear"
                variant="link"
                class="hidden p-0 text-sm font-medium underline underline-offset-4 @xl:inline-flex"
              />
            </div>
          </div>
        </div>
        <div class="@container mt-4">
          <div class="flex min-h-8 items-center gap-x-3">
            <p class="text-sm text-muted">
              {{ listings.length === 1 ? "1 home" : `${listings.length} homes` }}
            </p>
            <UButton
              v-if="search && searched"
              label="Clear"
              variant="link"
              class="p-0 text-sm font-medium underline underline-offset-4 @xl:hidden"
              inert
              aria-hidden="true"
            />
            <UButton
              v-if="search"
              color="neutral"
              variant="ghost"
              size="sm"
              trailing-icon="i-lucide-chevron-down"
              class="ms-auto -me-2.5"
              inert
              aria-hidden="true"
            >
              {{ sortLabel }}
            </UButton>
          </div>
          <ul class="mt-2 grid gap-x-6 gap-y-10 @xl:grid-cols-2 @5xl:grid-cols-3">
            <li v-for="(listing, index) in listings" :key="listing.slug">
              <ListingCard :listing="listing" :eager="index === 0" :priority="index === 0" />
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>
