<script setup lang="ts">
// The listings for sale or to rent, with a search box and filters, searched
// with Nohead's public search through Vue InstantSearch in the browser. What's
// searched for and chosen is kept in the page's address, so Back from a
// listing returns to it and a search can be shared.
import { instantMeiliSearch } from "@meilisearch/instant-meilisearch"
import { SEARCH_URL } from "@nohead/sdk/search"
import {
  AisConfigure,
  AisInfiniteHits,
  AisInstantSearch,
  AisNumericMenu,
  AisRangeInput,
  AisRefinementList,
  AisSearchBox,
  AisSortBy,
} from "vue-instantsearch/vue3/es"
import type { LocationQuery } from "vue-router"
import type { ListingHit } from "~/utils/search"

const props = defineProps<{
  deal: "Sale" | "Rent"
  token: string
  index: string
  /** The prices and floor areas the sliders span: the deal's listings', when the page was rendered. */
  bounds: { price: [number, number]; area: [number, number] }
  /** Every type and neighbourhood the deal's homes have: the filters show the ones no home is left in disabled. */
  options: { types: string[]; areas: string[] }
}>()

// shown: a set of results is on screen, for this deal (the page's heading follows it).
const emit = defineEmits<{ clear: []; shown: [deal: "Sale" | "Rent"] }>()

// Finite pagination, so search counts its results exactly.
const { searchClient } = instantMeiliSearch(SEARCH_URL, props.token, { finitePagination: true })
// Newest first, also when searching for words, unless sorted otherwise.
const indexName = `${props.index}:data.listed_on:desc`

/** The orders the list can take: each a sort of the index, and its name in the address (none for newest). */
const SORTS = [
  { label: "Newest", value: indexName, key: undefined },
  { label: "Lowest price", value: `${props.index}:data.price:asc`, key: "price-asc" },
  { label: "Highest price", value: `${props.index}:data.price:desc`, key: "price-desc" },
  { label: "Largest", value: `${props.index}:data.floor_area:desc`, key: "size-desc" },
]

/** The order the list is in, by name. */
const sortLabel = (value: string) => SORTS.find((item) => item.value === value)?.label ?? "Newest"

const { type: TYPE, area: AREA, beds: BEDS, price: PRICE, size: SIZE } = FIELDS

interface IndexUiState {
  query?: string
  sortBy?: string
  refinementList?: Record<string, string[]>
  numericMenu?: Record<string, string>
  range?: Record<string, string>
}

const listOf = (value: LocationQuery[string] | undefined) =>
  (Array.isArray(value) ? value : [value]).filter(
    (item): item is string => typeof item === "string" && item !== ""
  )
const oneOf = (value: LocationQuery[string] | undefined) => listOf(value)[0]

/** The address's search as InstantSearch's state: ?q=garden&type=House&area=Hackney&beds=2&price=500000:900000&size=80:&sort=price-asc */
function uiStateOf(query: LocationQuery): IndexUiState {
  const beds = oneOf(query.beds)
  const price = oneOf(query.price)
  const size = oneOf(query.size)
  const sort = SORTS.find((item) => item.key && item.key === oneOf(query.sort))
  return {
    query: oneOf(query.q) ?? "",
    sortBy: sort?.value ?? indexName,
    refinementList: { [TYPE]: listOf(query.type), [AREA]: listOf(query.area) },
    numericMenu: beds ? { [BEDS]: `${beds}:` } : {},
    range: { ...(price ? { [PRICE]: price } : {}), ...(size ? { [SIZE]: size } : {}) },
  }
}

/** InstantSearch's state as the address's search (the deal is the path: / or /rent). */
function queryOf(state: IndexUiState = {}) {
  const query: Record<string, string | string[]> = {}
  if (state.query?.trim()) query.q = state.query.trim()
  const types = state.refinementList?.[TYPE] ?? []
  const areas = state.refinementList?.[AREA] ?? []
  if (types.length) query.type = types
  if (areas.length) query.area = areas
  const beds = state.numericMenu?.[BEDS]?.split(":")[0]
  if (beds) query.beds = beds
  if (state.range?.[PRICE]) query.price = state.range[PRICE]
  if (state.range?.[SIZE]) query.size = state.range[SIZE]
  const sort = SORTS.find((item) => item.value === state.sortBy)?.key
  if (sort) query.sort = sort
  return query
}

const route = useRoute()
const router = useRouter()
/** The filters chosen, as the address says: the phone's Filters button counts them. */
const FILTER_KEYS = ["type", "area", "beds", "price", "size"]
const filterCount = computed(() => FILTER_KEYS.filter((key) => key in route.query).length)
/** The filters chosen, in words, for screen readers: "Type: House. Bedrooms: 2+." */
const filterSummary = computed(() => {
  const { type, area, beds, price, size } = route.query
  const unit = props.deal === "Rent" ? " a month" : ""
  const range = (value: unknown, format: (n: number) => string, after = "") => {
    const [min, max] = String(oneOf(value as LocationQuery[string]) ?? "")
      .split(":")
      .map((part) => (part ? Number(part) : undefined))
    if (min !== undefined && max !== undefined) return `${format(min)} to ${format(max)}${after}`
    if (min !== undefined) return `from ${format(min)}${after}`
    return max !== undefined ? `up to ${format(max)}${after}` : undefined
  }
  return [
    listOf(type).length && `Type: ${listOf(type).join(", ")}`,
    listOf(area).length && `Neighbourhood: ${listOf(area).join(", ")}`,
    oneOf(beds) && `Bedrooms: ${oneOf(beds)}+`,
    price && `Price: ${range(price, formatPrice, unit)}`,
    size && `Floor area: ${range(size, formatArea)}`,
  ]
    .filter(Boolean)
    .join(". ")
})
/** Whether anything is searched for or chosen, as the address says. */
const searched = computed(() => "q" in route.query || filterCount.value > 0)
const initialUiState = { [indexName]: uiStateOf(route.query) }

type UiState = Record<string, IndexUiState>

/** The address search wrote last: a change to anything else comes from outside (a link, Clear, Back). */
let written = ""
const keyOf = (query: Record<string, unknown>) => JSON.stringify(queryOf(uiStateOf(query as LocationQuery)))

function onStateChange({ uiState, setUiState }: { uiState: UiState; setUiState: (state: UiState) => void }) {
  setUiState(uiState)
  const query = queryOf(uiState[indexName])
  written = JSON.stringify(query)
  router.replace({ query })
}

// When the address changes from outside, such as For sale to To rent, search
// takes its state in place: the list stays mounted and changes once, rather
// than being rebuilt (which made Safari flash every photo).
let instance: { setUiState: (state: UiState) => void } | undefined
const setInstance = (value: typeof instance) => (instance = value)
watch(
  () => route.fullPath,
  () => {
    if (route.name !== "deal" || keyOf(route.query) === written) return
    written = keyOf(route.query)
    instance?.setUiState({ [indexName]: uiStateOf(route.query) })
  }
)

/** Clear the search box and every filter, keeping the order: search follows the address (above). */
async function clear() {
  clearTimeout(typing)
  pending = undefined
  await router.replace({ query: queryOf({ sortBy: uiStateOf(route.query).sortBy }) })
  emit("clear") // the page moves focus to its heading
}

/**
 * Where the filters open: in a box under the search, the list and the map
 * changing below it as they're chosen, from a tablet's width up (md); in a
 * drawer on a phone, where the box would push the homes off the screen.
 */
const wide = ref(false)
let screen: MediaQueryList | undefined
const follow = (event: { matches: boolean }) => (wide.value = event.matches)
onMounted(() => {
  screen = matchMedia("(min-width: 48rem)")
  follow(screen)
  screen.addEventListener("change", follow)
})
onBeforeUnmount(() => screen?.removeEventListener("change", follow))
const boxOpen = ref(false)
const drawerOpen = ref(false)
function openFilters() {
  if (wide.value) boxOpen.value = !boxOpen.value
  else drawerOpen.value = true
}

/**
 * A slider's range, written to the address, which search then follows
 * (above). InstantSearch's own refine drops a range reaching past the homes
 * the other filters leave, though the sliders span every home of the deal.
 */
function setRange(key: "price" | "size", { min, max }: { min?: number; max?: number }) {
  const state = stateNow()
  const attribute = key === "price" ? PRICE : SIZE
  const { [attribute]: _, ...others } = state.range ?? {}
  const limits = min === undefined && max === undefined ? {} : { [attribute]: `${min ?? ""}:${max ?? ""}` }
  router.replace({ query: queryOf({ ...state, range: { ...others, ...limits } }) })
}

/** The drawer's Clear filters: the words searched for and the order stay. */
function clearFilters() {
  const { query, sortBy } = stateNow()
  router.replace({ query: queryOf({ query, sortBy }) })
}

// Words are searched for once typing pauses, not at every keystroke.
let typing: ReturnType<typeof setTimeout> | undefined
/** The words typed but not yet searched for. */
let pending: string | undefined
function typed(refine: (query: string) => void, query: string) {
  clearTimeout(typing)
  pending = query
  typing = setTimeout(() => {
    pending = undefined
    refine(query)
  }, 200)
}
/** The address's search, with words still being typed taken now: a change written meanwhile keeps them. */
function stateNow() {
  const state = uiStateOf(route.query)
  if (pending === undefined) return state
  clearTimeout(typing)
  const query = pending
  pending = undefined
  return { ...state, query }
}
onBeforeUnmount(() => clearTimeout(typing))

// With "Search as I move the map" on (the map's own checkbox), only the listings in the map's view.
const mapView = useMapView()
const withinMap = computed(() => mapView.value.searchArea)
const filters = computed(() => {
  const deal = `data.deal = "${props.deal}"`
  const view = mapView.value.bounds
  if (!withinMap.value || !view) return deal
  return [
    deal,
    `data.lat >= ${view.south} AND data.lat <= ${view.north}`,
    `data.lng >= ${view.west} AND data.lng <= ${view.east}`,
  ].join(" AND ")
})

/**
 * The most bedrooms a home has among those every other filter leaves: the
 * bedroom choices above it are disabled. Bedrooms are a numeric menu, which
 * has no counts, so search is asked for them on its own, with the same
 * client and filters but bedrooms. Unknown (all choices on) until it answers.
 */
const mostBedrooms = ref<number>()
let bedroomsAsked = 0
watch(
  () => {
    const { beds: _, sort: __, ...others } = route.query
    return JSON.stringify([others, filters.value])
  },
  async () => {
    const state = uiStateOf(route.query)
    const numericFilters = Object.entries(state.range ?? {}).flatMap(([attribute, range]) => {
      const [min, max] = range.split(":")
      return [...(min ? [`${attribute}>=${min}`] : []), ...(max ? [`${attribute}<=${max}`] : [])]
    })
    const facetFilters = [TYPE, AREA]
      .map((attribute) => (state.refinementList?.[attribute] ?? []).map((value) => `${attribute}:${value}`))
      .filter((values) => values.length)
    const mine = ++bedroomsAsked
    try {
      const request = {
        indexName: props.index,
        params: {
          query: state.query ?? "",
          filters: filters.value,
          facetFilters,
          numericFilters,
          facets: [BEDS],
          hitsPerPage: 0,
        },
      }
      // instant-meilisearch's search takes InstantSearch's requests; its type is a wider union.
      const search = searchClient.search.bind(searchClient) as unknown as (
        requests: (typeof request)[]
      ) => Promise<{ results: unknown[] }>
      const { results } = await search([request])
      if (mine !== bedroomsAsked) return
      // The answer in InstantSearch's shape: facets as { value: count }.
      const answer = results[0] as { facets?: Record<string, Record<string, number>> } | undefined
      const counts = Object.entries(answer?.facets?.[BEDS] ?? {}).filter(([, count]) => count > 0)
      mostBedrooms.value = counts.length ? Math.max(...counts.map(([beds]) => Number(beds))) : 0
    } catch {
      if (mine === bedroomsAsked) mostBedrooms.value = undefined // every choice stays on
    }
  },
  { immediate: true }
)

/** Whether the sort menu is open. */
const openMenu = ref<string>()
function toggleMenu(name: string, open: boolean) {
  if (open) openMenu.value = name
  else if (openMenu.value === name) openMenu.value = undefined
}

/** The sliders' steps: £25,000 for a sale, £50 for a month's rent, 5 m². */
const priceStep = computed(() => (props.deal === "Sale" ? 25_000 : 50))
const formatPrice = (price: number) => amountOf(price)
const formatArea = (area: number) => `${area} m²`
/** A choice of order applies at once and closes its menu, as a select would. */
function choose(refine: (value: string) => void, value: string) {
  refine(value)
  openMenu.value = undefined
}

/** The words searched for, for the no-results message. */
const words = computed(() => (typeof route.query.q === "string" ? route.query.q.trim() : ""))
</script>

<template>
  <AisInstantSearch
    :search-client="searchClient"
    :index-name="indexName"
    :initial-ui-state="initialUiState"
    :on-state-change="onStateChange"
    :future="{ preserveSharedStateOnUnmount: true }"
  >
    <AisConfigure :filters="filters" :hits-per-page.camel="48" />
    <SearchInstance @instance="setInstance" />

    <!--
      The search box and one Filters button: side by side where there's room,
      each the full width, one above the other, on a phone. The button opens
      every filter in the box below it, or the drawer on a phone, so choosing
      one moves nothing here.
    -->
    <div class="@container">
      <div class="flex flex-wrap items-center gap-2 @xl:flex-nowrap">
        <AisSearchBox class="w-full @xl:max-w-sm">
          <template #default="{ currentRefinement, refine }">
            <UInput
              :model-value="currentRefinement"
              type="search"
              icon="i-lucide-search"
              size="lg"
              :ui="{ leadingIcon: 'size-4' }"
              placeholder="Street, area or feature"
              aria-label="Search the homes"
              class="w-full"
              @update:model-value="(value: string | number) => typed(refine, String(value))"
            />
          </template>
        </AisSearchBox>

        <!-- Filters, and beside it Clear once anything is searched for or chosen (on a phone, Clear is by the count). -->
        <div class="flex w-full shrink-0 items-center gap-4 @xl:w-auto">
          <UButton
            :label="filterCount ? `Filters · ${filterCount}` : 'Filters'"
            :aria-label="filterCount ? `Filters, ${filterCount} chosen` : undefined"
            :aria-describedby="filterCount ? 'filters-chosen' : undefined"
            icon="i-lucide-sliders-horizontal"
            :trailing-icon="wide ? (boxOpen ? 'i-lucide-chevron-up' : 'i-lucide-chevron-down') : undefined"
            :ui="{ leadingIcon: 'size-4' }"
            color="neutral"
            variant="outline"
            size="lg"
            :aria-expanded="wide ? boxOpen : undefined"
            :aria-controls="wide ? 'filters' : undefined"
            :aria-haspopup="wide ? undefined : 'dialog'"
            class="flex-1 justify-center @xl:flex-none"
            @click="openFilters"
          />
          <span id="filters-chosen" class="sr-only">{{ filterSummary }}</span>
          <UButton
            v-if="searched"
            label="Clear"
            variant="link"
            class="hidden p-0 text-sm font-medium underline underline-offset-4 @xl:inline-flex"
            @click="clear"
          />
        </div>
      </div>

      <!--
        The filters' box: what's chosen in it changes the list below and the
        map at once. It opens and closes by its height (a grid row from 0fr
        to 1fr) and fades, at once with reduced motion; closed, it's inert.
      -->
      <div
        v-if="wide"
        id="filters"
        :inert="!boxOpen"
        class="grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none"
        :class="boxOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
      >
        <!-- Its edge is drawn inside it, which the clipping can't cut, so closed it takes no room. -->
        <div class="min-h-0 overflow-hidden">
          <div class="@container mt-3 rounded-lg bg-elevated/60 p-5 ring ring-default ring-inset">
            <FilterFields
              inline
              :bounds="bounds"
              :price-step="priceStep"
              :format-price="formatPrice"
              :format-area="formatArea"
              :set-range="setRange"
              :options="options"
              :most-bedrooms="mostBedrooms"
            />
          </div>
        </div>
      </div>
    </div>

    <!--
      The filters and the order, kept in force while their controls are gone
      (the drawer unmounts its contents, the sort menu goes with the results,
      and a widget that's gone stops applying). Each draws
      an empty span: an empty slot would fall back to the widget's own list.
    -->
    <div hidden>
      <AisRefinementList :attribute="TYPE">
        <template #default>
          <span />
        </template>
      </AisRefinementList>
      <AisRefinementList :attribute="AREA">
        <template #default>
          <span />
        </template>
      </AisRefinementList>
      <AisNumericMenu :attribute="BEDS" :items="BEDROOM_CHOICES">
        <template #default>
          <span />
        </template>
      </AisNumericMenu>
      <AisRangeInput :attribute="PRICE">
        <template #default>
          <span />
        </template>
      </AisRangeInput>
      <AisRangeInput :attribute="SIZE">
        <template #default>
          <span />
        </template>
      </AisRangeInput>
      <!-- The order too: the menu beside the count goes when nothing matches. -->
      <AisSortBy :items="SORTS">
        <template #default>
          <span />
        </template>
      </AisSortBy>
    </div>

    <FilterDrawer
      v-model:open="drawerOpen"
      :bounds="bounds"
      :price-step="priceStep"
      :format-price="formatPrice"
      :format-area="formatArea"
      :set-range="setRange"
      :options="options"
      :most-bedrooms="mostBedrooms"
      :filtered="filterCount > 0"
      @clear="clearFilters"
    />

    <AisInfiniteHits>
      <template #default="{ items, isLastPage, refineNext }">
        <SearchResults
          :items="items as ListingHit[]"
          :is-last-page="isLastPage"
          :words="words"
          :within-map="withinMap"
          @more="refineNext"
          @shown="(shown) => emit('shown', shown ?? deal)"
        >
          <template #clear>
            <UButton
              v-if="searched"
              label="Clear"
              variant="link"
              class="p-0 text-sm font-medium underline underline-offset-4 @xl:hidden"
              @click="clear"
            />
          </template>
          <template #sort>
            <AisSortBy :items="SORTS">
              <template #default="{ currentRefinement, refine }">
                <UPopover :open="openMenu === 'sort'" @update:open="toggleMenu('sort', $event)">
                  <UButton
                    :aria-label="`Sort: ${sortLabel(currentRefinement)}`"
                    color="neutral"
                    variant="ghost"
                    size="sm"
                    trailing-icon="i-lucide-chevron-down"
                    class="-me-2.5"
                  >
                    {{ sortLabel(currentRefinement) }}
                  </UButton>
                  <template #content>
                    <URadioGroup
                      :model-value="currentRefinement"
                      :items="SORTS.map(({ label, value }) => ({ label, value }))"
                      legend="Sort"
                      :ui="{ legend: 'sr-only' }"
                      class="p-4"
                      @update:model-value="(value) => choose(refine, String(value))"
                    />
                  </template>
                </UPopover>
              </template>
            </AisSortBy>
          </template>
        </SearchResults>
      </template>
    </AisInfiniteHits>
  </AisInstantSearch>
</template>
