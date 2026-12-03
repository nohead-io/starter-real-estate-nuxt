<script setup lang="ts">
// A map of listings, each a price tag linking to its page, on OpenFreeMap's
// free vector tiles (no key). It draws with WebGL in the browser: put it in
// <ClientOnly>. MapLibre loads with it, not with the page.
import type * as MapLibre from "maplibre-gl"

export interface MapBounds {
  south: number
  west: number
  north: number
  east: number
}

export interface MapListing {
  slug: string
  lat: number
  lng: number
  /** What its tag shows: a price, or a place. */
  label: string
  /** The listing's title, which names its link with the label. */
  title: string
}

const props = defineProps<{
  listings: MapListing[]
  /** For one listing's page: a closer view, and no links. */
  single?: boolean
  /** Keep the view where the visitor moved it when the listings change, rather than fit them. */
  keepView?: boolean
  /** The slug of a listing to make stand out: its card is under the pointer or keyboard. */
  highlighted?: string
}>()

const emit = defineEmits<{
  /** The area in view, after each move: south-west and north-east corners. */
  bounds: [MapBounds]
}>()

const container = useTemplateRef("container")
const colorMode = useColorMode()
const router = useRouter()
const style = () => `https://tiles.openfreemap.org/styles/${colorMode.value === "dark" ? "dark" : "positron"}`

let maplibregl: typeof MapLibre
let resizing: ResizeObserver | undefined
let map: MapLibre.Map | undefined
let markers: { slug: string; lat: number; marker: MapLibre.Marker }[] = []
const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

function drawMarkers() {
  for (const { marker } of markers) marker.remove()
  markers = props.listings.map((listing) => {
    const tag = document.createElement(props.single ? "span" : "a")
    tag.className = "rounded-full bg-inverted px-2 py-0.5 text-xs font-semibold text-inverted shadow"
    tag.textContent = listing.label
    if (tag instanceof HTMLAnchorElement) {
      tag.href = `/listings/${listing.slug}`
      tag.setAttribute("aria-label", `${listing.label}, ${listing.title}`)
      // A plain click goes through the router, as a NuxtLink would, so the
      // page doesn't reload and the map stays; a new tab or window is the browser's.
      tag.addEventListener("click", (event) => {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
        event.preventDefault()
        router.push(tag.pathname)
      })
      // The tag under the pointer or keyboard comes forward, over any it
      // overlaps, inverted (the tags are ink: no colour to switch to).
      tag.className +=
        " transition-colors hover:z-10 hover:bg-default hover:text-highlighted hover:ring-2 hover:ring-(--ui-border-inverted) focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    }
    const marker = new maplibregl.Marker({ element: tag }).setLngLat([listing.lng, listing.lat]).addTo(map!)
    return { slug: listing.slug, lat: listing.lat, marker }
  })
  highlight()
  declutter()
}

/**
 * Tags that would overlap at this zoom: each one, north first, moves down
 * below the tags already placed, so every price stays readable. As the map
 * zooms in and they separate, they go back to their places.
 */
function declutter() {
  if (!map) return
  const placed: { left: number; top: number; right: number; bottom: number }[] = []
  for (const { marker } of [...markers].sort((a, b) => b.lat - a.lat)) {
    const tag = marker.getElement()
    const point = map.project(marker.getLngLat())
    const width = tag.offsetWidth
    const height = tag.offsetHeight
    let top = point.y - height / 2
    const left = point.x - width / 2
    const overlaps = () =>
      placed.find((r) => left < r.right && left + width > r.left && top < r.bottom && top + height > r.top)
    for (let tries = 0, hit = overlaps(); hit && tries < 4; tries++, hit = overlaps()) top = hit.bottom + 2
    marker.setOffset([0, top - (point.y - height / 2)])
    placed.push({ left, top, right: left + width, bottom: top + height })
  }
}

/** The highlighted listing's tag comes forward, inverted, as under the pointer. */
const HIGHLIGHTED = ["z-10", "bg-default!", "text-highlighted!", "ring-2", "ring-(--ui-border-inverted)"]
function highlight() {
  for (const { slug, marker } of markers) {
    const on = slug === props.highlighted
    for (const name of HIGHLIGHTED) marker.getElement().classList.toggle(name, on)
  }
}

function fit(moving = true) {
  if (!map || props.listings.length === 0) return
  // From one page to the next the map moves, unless motion is reduced.
  const animate = moving && !reducedMotion()
  if (props.single) {
    const center: [number, number] = [props.listings[0]!.lng, props.listings[0]!.lat]
    if (animate) map.flyTo({ center, zoom: 15, duration: 800 })
    else map.jumpTo({ center, zoom: 15 })
    return
  }
  const bounds = new maplibregl.LngLatBounds()
  for (const listing of props.listings) bounds.extend([listing.lng, listing.lat])
  // Clear of the search-area box (top left), the zoom buttons (top right),
  // and the credits, with the List button above them below desktop widths
  // (app/layouts/map.vue). On a short map, such as a phone on its side, both
  // shrink in proportion, keeping the middle half for the homes.
  const top = 72
  const bottom = matchMedia("(min-width: 1024px)").matches ? 72 : 112
  const scale = Math.min(1, container.value!.clientHeight / 2 / (top + bottom))
  map.fitBounds(bounds, {
    padding: { top: top * scale, right: 72, bottom: bottom * scale, left: 48 },
    maxZoom: 15,
    animate,
    duration: 600,
  })
}

function emitBounds() {
  const bounds = map!.getBounds()
  emit("bounds", {
    south: bounds.getSouth(),
    west: bounds.getWest(),
    north: bounds.getNorth(),
    east: bounds.getEast(),
  })
}

onMounted(async () => {
  const [library, worker] = await Promise.all([
    import("maplibre-gl"),
    // MapLibre finds its worker beside its own file, which bundlers move:
    // point it at the worker as Vite emits it.
    import("maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url"),
    import("maplibre-gl/dist/maplibre-gl.css"),
  ])
  maplibregl = library
  maplibregl.setWorkerUrl(worker.default)
  map = new maplibregl.Map({
    container: container.value!,
    style: style(),
    center: [-0.08, 51.52],
    zoom: 11,
    attributionControl: { compact: true },
  })
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right")
  map.on("moveend", emitBounds)
  map.on("zoom", declutter)
  // The map can start hidden (phones open it over the page): when it gets a
  // size, it redraws, and fits the listings if it had none before.
  let sized = container.value!.clientWidth > 0
  resizing = new ResizeObserver(() => {
    map?.resize()
    if (!sized && container.value!.clientWidth > 0) fit(false)
    sized = container.value!.clientWidth > 0
    declutter()
  })
  resizing.observe(container.value!)
  drawMarkers()
  fit(false)
})

watch(
  () => props.listings,
  () => {
    if (!map) return
    drawMarkers()
    if (!props.keepView) fit()
  }
)
watch(() => props.highlighted, highlight)
watch(
  () => colorMode.value,
  () => map?.setStyle(style())
)

onBeforeUnmount(() => {
  resizing?.disconnect()
  map?.remove()
})
</script>

<template>
  <div ref="container" class="size-full" />
</template>
