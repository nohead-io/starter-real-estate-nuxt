<script setup lang="ts">
// Hands the InstantSearch instance it sits in to its parent (ListingSearch),
// which sets its state when the page's address changes. Renders nothing.
const instance = inject<{ setUiState: (state: Record<string, unknown>) => void }>(
  "$_ais_instantSearchInstance"
)
const emit = defineEmits<{ instance: [typeof instance] }>()
onMounted(() => emit("instance", instance))
</script>

<template>
  <span hidden />
</template>
