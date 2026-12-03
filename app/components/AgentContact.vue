<script setup lang="ts">
// An agent's phone and email, as links: on the about page and in a home's agent card.
// The icons keep their size, and a long email breaks rather than overflow.
const props = defineProps<{ phone: string; email: string }>()

/**
 * The number to dial: its digits and plus, up to any words ("ext. 12",
 * "mobile"), without a trunk "(0)": "+44 (0)20 7946 0183" calls +442079460183.
 */
const dial = computed(() =>
  props.phone
    .replace(/\(0\)/, "")
    .split(/[a-z]/i)[0]!
    .replace(/[^+\d]/g, "")
)
</script>

<template>
  <ul class="space-y-1 text-sm">
    <li class="flex items-center gap-2">
      <UIcon name="i-lucide-phone" class="size-4 shrink-0 text-muted" aria-hidden="true" />
      <ULink :to="`tel:${dial}`">{{ phone }}</ULink>
    </li>
    <li class="flex items-center gap-2">
      <UIcon name="i-lucide-mail" class="size-4 shrink-0 text-muted" aria-hidden="true" />
      <ULink :to="`mailto:${email}`" class="wrap-anywhere">{{ email }}</ULink>
    </li>
  </ul>
</template>
