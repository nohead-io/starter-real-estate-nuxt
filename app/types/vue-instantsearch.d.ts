// Vue InstantSearch ships no types for its Vue 3 build: its components,
// loosely, with the slot props this site uses.
declare module "vue-instantsearch/vue3/es" {
  /* eslint-disable @typescript-eslint/no-explicit-any */
  type Component<Slot = Record<string, any>> = new () => {
    $props: Record<string, any>
    $slots: { default?: (props: Slot) => any }
  }
  interface Item {
    value: string
    label: string
    count: number
    isRefined: boolean
  }
  interface Range {
    min?: number
    max?: number
  }
  export const AisInstantSearch: Component
  export const AisConfigure: Component
  export const AisSearchBox: Component<{ currentRefinement: string; refine: (query: string) => void }>
  export const AisRefinementList: Component<{ items: Item[]; refine: (value: string) => void }>
  export const AisNumericMenu: Component<{ items: Item[]; refine: (value: string) => void }>
  export const AisRangeInput: Component<{
    currentRefinement: Range
    range: Range
    refine: (range: Range) => void
  }>
  export const AisInfiniteHits: Component<{ items: any[]; isLastPage: boolean; refineNext: () => void }>
  export const AisSortBy: Component<{
    items: { value: string; label: string }[]
    currentRefinement: string
    refine: (value: string) => void
  }>
  export const AisStats: Component<{ nbHits: number }>
}
