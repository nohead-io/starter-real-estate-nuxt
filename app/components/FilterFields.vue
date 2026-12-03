<script setup lang="ts">
// Every filter, laid out in full: stacked in the phone's drawer
// (FilterDrawer), in a grid in the box under the search on a larger
// screen (inline): type, bedrooms, neighbourhood and the two ranges side by side. In ListingSearch's InstantSearch.
import { AisNumericMenu, AisRangeInput, AisRefinementList } from "vue-instantsearch/vue3/es"

const props = defineProps<{
  bounds: { price: [number, number]; area: [number, number] }
  priceStep: number
  formatPrice: (price: number) => string
  formatArea: (area: number) => string
  /**
   * Sets a range (ListingSearch writes it to the address). Not the widget's
   * own refine, which drops a range reaching past the homes the other
   * filters leave: a top price of £2.5m with only flats under £1.2m chosen.
   */
  setRange: (key: "price" | "size", range: { min?: number; max?: number }) => void
  /** Every type and neighbourhood the deal's homes have. */
  options: { types: string[]; areas: string[] }
  /** The most bedrooms among the homes the other filters leave: the choices above it are disabled. */
  mostBedrooms?: number
  /**
   * In the box under the search (a container): four columns where it's 48rem
   * wide, two below: type, bedrooms and neighbourhood one choice to a line,
   * the two ranges one above the other.
   */
  inline?: boolean
}>()

interface Item {
  value: string
  label: string
  count: number
  isRefined: boolean
}
/**
 * A list's choices with the ones no home is left in added back, disabled:
 * search returns only those with homes, and choices that came and went
 * moved the others about. A chosen one is always there, so it can be unticked.
 */
function withAll(items: Item[], all: string[]) {
  const missing = all
    .filter((value) => !items.some((item) => item.value === value))
    .map((value) => ({ value, label: value, count: 0, isRefined: false }))
  return [...items, ...missing].sort((a, b) => a.label.localeCompare(b.label))
}

/** Whether no home the other filters leave has so many bedrooms (unknown until search says: then no). */
const bedroomsLeft = (start?: number) =>
  start !== undefined && props.mostBedrooms !== undefined && start > props.mostBedrooms
</script>

<template>
  <div :class="inline ? 'grid grid-cols-2 gap-x-8 gap-y-8 @3xl:grid-cols-4' : 'space-y-6'">
    <AisRefinementList
      :attribute="FIELDS.type"
      :sort-by="BY_NAME"
      :limit="FACET_LIMIT"
      :class="inline && 'row-span-2'"
    >
      <template #default="{ items, refine }">
        <fieldset>
          <legend class="text-sm font-medium text-highlighted">Type</legend>
          <div class="mt-3 grid gap-3" :class="inline ? 'grid-cols-1' : 'grid-cols-2'">
            <UCheckbox
              v-for="item in withAll(items, options.types)"
              :key="item.value"
              :model-value="item.isRefined"
              :label="item.count || item.isRefined ? `${item.label} (${item.count})` : item.label"
              :disabled="!item.count && !item.isRefined"
              :ui="{ label: 'wrap-anywhere' }"
              @update:model-value="refine(item.value)"
            />
          </div>
        </fieldset>
      </template>
    </AisRefinementList>

    <AisNumericMenu :attribute="FIELDS.beds" :items="BEDROOM_CHOICES" :class="inline && 'row-span-2'">
      <template #default="{ items, refine }">
        <URadioGroup
          :model-value="items.find((item) => item.isRefined)?.value"
          :items="
            items.map((item, index) => ({
              label: item.label,
              value: item.value,
              disabled: !item.isRefined && bedroomsLeft(BEDROOM_CHOICES[index]?.start),
            }))
          "
          legend="Bedrooms"
          :ui="{
            legend: 'mb-3 text-sm font-medium text-highlighted',
            fieldset: inline ? 'grid gap-3' : 'grid grid-cols-2 gap-3',
          }"
          @update:model-value="(value) => refine(String(value))"
        />
      </template>
    </AisNumericMenu>

    <AisRefinementList
      :attribute="FIELDS.area"
      :sort-by="BY_NAME"
      :limit="FACET_LIMIT"
      :class="inline && 'row-span-2'"
    >
      <template #default="{ items, refine }">
        <fieldset>
          <legend class="text-sm font-medium text-highlighted">Neighbourhood</legend>
          <div class="mt-3 grid gap-3" :class="inline ? 'grid-cols-1' : 'grid-cols-2'">
            <UCheckbox
              v-for="item in withAll(items, options.areas)"
              :key="item.value"
              :model-value="item.isRefined"
              :label="item.count || item.isRefined ? `${item.label} (${item.count})` : item.label"
              :disabled="!item.count && !item.isRefined"
              :ui="{ label: 'wrap-anywhere' }"
              @update:model-value="refine(item.value)"
            />
          </div>
        </fieldset>
      </template>
    </AisRefinementList>

    <AisRangeInput :attribute="FIELDS.price">
      <template #default="{ currentRefinement }">
        <div>
          <p class="text-sm font-medium text-highlighted">Price</p>
          <RangeSlider
            name="Price"
            :bounds="bounds.price"
            :step="priceStep"
            :current="currentRefinement"
            :format="formatPrice"
            class="mt-4"
            @refine="setRange('price', $event)"
          />
        </div>
      </template>
    </AisRangeInput>

    <AisRangeInput :attribute="FIELDS.size">
      <template #default="{ currentRefinement }">
        <div>
          <p class="text-sm font-medium text-highlighted">Floor area</p>
          <RangeSlider
            name="Floor area"
            :bounds="bounds.area"
            :step="5"
            :current="currentRefinement"
            :format="formatArea"
            class="mt-4"
            @refine="setRange('size', $event)"
          />
        </div>
      </template>
    </AisRangeInput>
  </div>
</template>
