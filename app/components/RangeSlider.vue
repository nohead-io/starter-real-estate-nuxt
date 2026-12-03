<script setup lang="ts">
// A range, such as a price, on a slider with two thumbs, its ends written
// below it. The search follows when a thumb is let go, or after each arrow
// key. In the filters' box and the phone's drawer (FilterFields).
const props = defineProps<{
  name: string
  bounds: [number, number]
  step: number
  current: { min?: number; max?: number }
  format: (value: number) => string
}>()

const emit = defineEmits<{ refine: [{ min?: number; max?: number }] }>()

const value = ref<number[]>([])
const sync = () => {
  value.value = [props.current.min ?? props.bounds[0], props.current.max ?? props.bounds[1]]
}
// Also when its scale changes (For sale to To rent), with no range chosen either side.
watch(() => [props.current.min, props.current.max, ...props.bounds], sync, { immediate: true })

/** A thumb at the end of the range means no limit that side. */
function commit(chosen: number[]) {
  const [min, max] = chosen as [number, number]
  emit("refine", {
    min: min > props.bounds[0] ? min : undefined,
    max: max < props.bounds[1] ? max : undefined,
  })
}
</script>

<template>
  <div>
    <USlider
      v-model="value"
      :min="bounds[0]"
      :max="bounds[1]"
      :step="step"
      :min-steps-between-thumbs="1"
      :aria-label="name"
      @value-commit="commit"
    />
    <p class="mt-3 flex justify-between text-sm text-muted tabular-nums">
      <span>{{ format(value[0] ?? bounds[0]) }}</span>
      <span>{{ format(value[1] ?? bounds[1]) }}</span>
    </p>
  </div>
</template>
