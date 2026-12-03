<script setup lang="ts">
// Search's results: the count, the cards and Show more, and the same homes
// on the map. A new set of results waits until the photos of its first cards
// have loaded (or a moment has passed), so the list changes once, with its
// photos, rather than showing blank cards first. The first set, which takes
// over from the server's list while hidden, loads the photos of the cards in
// view eagerly and waits for them to decode in the page: Safari doesn't load a
// lazy image in a hidden list, and paints a new image blank until it has
// decoded it.
import type { ListingHit } from "~/utils/search"

const props = defineProps<{
  items: ListingHit[]
  isLastPage: boolean
  /** The words searched for, for the message when nothing matches. */
  words: string
  withinMap: boolean
}>()
// shown: a set of results is on screen, with the deal its homes are (none when nothing matches).
const emit = defineEmits<{ more: []; shown: [deal?: "Sale" | "Rent"] }>()

/** How long a new set of results waits for its photos at most. */
const WAIT = 600
/** The cards whose photos it waits for: the first rows, in view. */
const FIRST = 6

const img = useImage()
const list = useTemplateRef<HTMLElement>("list")
const shown = shallowRef<ListingHit[]>([])
let latest = 0
/**
 * How many cards load eagerly. For the first set, built hidden, every card
 * that can be in the window: a card is at least about 280px wide and tall,
 * so this covers it with some to spare. Afterwards only the first, as the
 * list shows as it loads. Safari heeds `loading` only on a new image.
 */
const eagerCount = ref(1)
const CARD_MIN = 280
/** Whether a set has been shown: the first one is built hidden. */
let revealed = false

/** Loads and decodes a card's cover at the size the card will ask for. */
function preload(hit: ListingHit) {
  const url = hit.expanded.photos?.[0]?.image_url
  if (!url) return Promise.resolve()
  const { sizes, ...modifiers } = CARD_IMAGE
  const variant = img.getSizes(url, { sizes, modifiers })
  const image = new Image()
  image.sizes = variant.sizes ?? ""
  image.srcset = variant.srcset ?? ""
  image.src = variant.src ?? url
  return image.decode().catch(() => {})
}

/** Decodes the photos of the cards in view, as they are in the page, waiting a moment at most. */
async function decodeInView() {
  await nextTick()
  const images = [...(list.value?.querySelectorAll("img") ?? [])].filter((image) => {
    const { top, bottom } = image.getBoundingClientRect()
    return bottom > 0 && top < innerHeight
  })
  await Promise.race([
    Promise.all(images.map((image) => image.decode().catch(() => {}))),
    new Promise((resolve) => setTimeout(resolve, WAIT)),
  ])
}

watch(
  () => props.items,
  async (items) => {
    const mine = ++latest
    // Show more adds to what's shown, and a repeat of the same homes changes
    // nothing: no wait. Otherwise, wait for the first photos.
    const keeps = items.length >= shown.value.length && shown.value.every((hit, i) => items[i]?.id === hit.id)
    if (!keeps && shown.value.length) {
      await Promise.race([
        Promise.all(items.slice(0, FIRST).map(preload)),
        new Promise((resolve) => setTimeout(resolve, WAIT)),
      ])
    }
    if (mine !== latest) return
    const first = !revealed
    eagerCount.value = first ? Math.ceil(innerWidth / CARD_MIN) * Math.ceil(innerHeight / CARD_MIN) : 1
    shown.value = items
    if (first) await decodeInView()
    if (mine !== latest) return
    revealed = true
    emit("shown", items[0]?.data.deal)
    eagerCount.value = 1
  },
  { immediate: true }
)
</script>

<template>
  <div class="@container mt-4">
    <MapSync :hits="shown" />
    <!--
      The count, then Clear on a phone and the list's order (the clear and
      sort slots); the count is announced as it changes.
    -->
    <div class="flex min-h-8 items-center gap-x-3">
      <div role="status" :class="shown.length ? 'min-w-0' : 'flex-1'">
        <p v-if="shown.length" class="text-sm text-muted">
          {{ shown.length === 1 ? "1 home" : `${shown.length} homes` }}
        </p>
        <div v-else class="rounded-lg p-8 text-center ring ring-default">
          <p class="font-medium text-highlighted">
            {{ words ? `No homes match “${words}”.` : "No homes match." }}
          </p>
          <p class="mt-1 text-sm text-muted">
            {{
              withinMap
                ? "Move the map, or turn off Search as I move the map."
                : "Clear the search, or try fewer filters."
            }}
          </p>
        </div>
      </div>
      <slot v-if="shown.length" name="clear" />
      <div v-if="shown.length" class="ms-auto">
        <slot name="sort" />
      </div>
    </div>
    <!-- With nothing to show, Clear (on a phone) goes under the message. -->
    <div v-if="!shown.length" class="mt-3 flex justify-center">
      <slot name="clear" />
    </div>
    <ul v-if="shown.length" ref="list" class="mt-2 grid gap-x-6 gap-y-10 @xl:grid-cols-2 @5xl:grid-cols-3">
      <li v-for="(hit, position) in shown" :key="hit.id">
        <ListingCard :listing="cardOfHit(hit)" :eager="position < eagerCount" :priority="position === 0" />
      </li>
    </ul>
    <UButton
      v-if="!isLastPage"
      label="Show more"
      color="neutral"
      variant="outline"
      class="mt-8"
      @click="emit('more')"
    />
  </div>
</template>
