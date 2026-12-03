import type { MapBounds, MapListing } from "~/components/ListingsMap.vue"

/**
 * What the map beside the content shows (app/layouts/map.vue), set by the
 * page in front of it: one map for every page in that layout, so it stays
 * put, and moves, as the visitor goes from the list to a home and back.
 */
export interface MapView {
  listings: MapListing[]
  /** One home's page: a closer view of it, its tag not a link. */
  single: boolean
  /** The listing a card under the pointer or keyboard stands for: its tag stands out. */
  highlighted?: string
  /** Whether the page searches the map's area ("Search as I move the map"), and whether that's on. */
  searchable: boolean
  searchArea: boolean
  /** The area in view, after each move. */
  bounds?: MapBounds
}

export function useMapView() {
  return useState<MapView>("map-view", () => ({
    listings: [],
    single: false,
    searchable: false,
    searchArea: false,
  }))
}

/** Shows these listings on the map, for this page: a list, or (single) one home. */
export function showOnMap(
  listings: MaybeRefOrGetter<MapListing[]>,
  options: { single?: boolean; searchable?: boolean } = {}
) {
  const view = useMapView()
  watch(
    () => toValue(listings),
    (value) => {
      view.value.listings = value
      view.value.single = options.single ?? false
      view.value.searchable = options.searchable ?? false
      if (!view.value.searchable) view.value.searchArea = false
    },
    { immediate: true }
  )
}
