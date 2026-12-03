<script setup lang="ts">
// A home's photos: the first large, the next two beside it (on wider
// screens), and every one full screen in a viewer, with its caption, opened
// on the photo clicked.
import type { Photo } from "#shared/types/listing"

const props = defineProps<{ photos: Photo[]; title: string }>()

const open = ref(false)
/** The photo the viewer opens on, and the one it shows. */
const start = ref(0)
const current = ref(0)
/**
 * The viewer's carousel options, made once: a new object each render (as
 * an inline one is, and "Photo N of 4" renders on every move) makes the
 * carousel start over, which undid every move.
 */
const STILL_FOR_REDUCED_MOTION = { "(prefers-reduced-motion: reduce)": { duration: 0 } }
/**
 * A button over a photo (All photos, and the viewer's arrows from sm up):
 * white in both themes, with a see-through dark ring outside it, so its edge
 * darkens the photo a little rather than drawing a grey line on it. Below sm,
 * the arrows keep the look beside the caption.
 */
const ON_PHOTO =
  "bg-white text-neutral-900 shadow-sm ring ring-black/15 hover:bg-neutral-100 active:bg-neutral-100 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-100"
/** Solid, not Nuxt UI's outlined arrows, whose ring is drawn inside them. */
const ARROW_BUTTON = { color: "neutral", variant: "solid" } as const
/**
 * At the first and last photo an arrow fades out and goes, rather than
 * showing disabled (at once with reduced motion), and stays white as it
 * fades: Nuxt UI's disabled solid button is dark. Its visibility waits for
 * the fade, then takes it out of the tab order. Its tap area is 44px wide,
 * past its 32px circle.
 */
const ARROW = `${ON_PHOTO} transition-[opacity,visibility,background-color] duration-200 motion-reduce:transition-none disabled:invisible disabled:bg-white disabled:opacity-0 aria-disabled:invisible aria-disabled:bg-white aria-disabled:opacity-0 after:absolute after:-inset-1.5`
/**
 * On a phone the photo fills the viewer's width, and the arrows sit below it,
 * either side of the caption, rather than over the photo: centred on a
 * caption of one or two lines, which is at least 40px tall (min-h-10). From
 * sm up, they're beside the photo's middle again. (sm:start-4 and sm:end-4
 * replace Nuxt UI's sm:-start-12 and sm:-end-12, which put them outside the
 * viewer.)
 */
const ARROW_PLACE = "top-auto bottom-1 translate-y-0 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2"

// The carousel takes arrow keys only while it has focus, and the dialog
// opens with focus on its close button: while the viewer is open, Left and
// Right move it wherever focus is in the dialog.
type Embla = { scrollPrev: () => void; scrollNext: () => void }
const viewer = useTemplateRef<{ emblaApi?: Embla }>("viewer")
function arrows(event: KeyboardEvent) {
  if (!open.value || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
  if (!(event.target instanceof Element) || !event.target.closest("[role=dialog]")) return
  const api = viewer.value?.emblaApi
  if (event.key === "ArrowLeft") api?.scrollPrev()
  else if (event.key === "ArrowRight") api?.scrollNext()
  else return
  event.preventDefault()
}
onMounted(() => addEventListener("keydown", arrows))
onBeforeUnmount(() => removeEventListener("keydown", arrows))

/**
 * The viewer opens with focus on itself, not on its close button: the arrow
 * keys move the photos from anywhere in it, and with focus on the close
 * button, the first arrow key drew its focus ring. Tab still reaches it.
 */
function focusViewer(event: Event) {
  event.preventDefault()
  ;(event.target as HTMLElement | null)?.focus()
}

/**
 * A photo's been moved to. If that took away the arrow that had focus (the
 * first or last photo), focus goes to the viewer, so the arrow keys still
 * move it.
 */
async function selected(index: number) {
  current.value = index
  await nextTick()
  const active = document.activeElement
  if (active instanceof HTMLButtonElement && active.disabled)
    active.closest<HTMLElement>("[role=dialog]")?.focus()
}

function show(index: number) {
  start.value = index
  current.value = index
  open.value = true
}

const tiles = computed(() => props.photos.slice(0, 3))
const allLabel = computed(() => `All ${props.photos.length} photos`)
</script>

<template>
  <div class="@container">
    <!--
      The large photo's 3:2 sets the height; the two small ones share it, so
      all three end together. A second photo alone has the column to itself,
      and a single photo the whole width.
    -->
    <div class="relative grid gap-2" :class="tiles.length > 1 && '@2xl:grid-cols-[2fr_1fr] @2xl:grid-rows-2'">
      <button
        v-for="(photo, index) in tiles"
        :key="photo.url"
        type="button"
        class="group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        :class="[
          PHOTO_FRAME,
          index === 0 || tiles.length === 2 ? '@2xl:row-span-2' : '',
          index > 0 && 'hidden @2xl:block',
          index === 0 ? 'aspect-3/2' : 'aspect-3/2 @2xl:aspect-auto',
        ]"
        :aria-label="`Show photo ${index + 1} of ${photos.length}: ${photo.alt}`"
        @click="show(index)"
      >
        <NuxtImg
          :src="photo.url"
          :alt="photo.alt"
          :width="index === 0 ? 1200 : 600"
          :height="index === 0 ? 800 : 400"
          fit="cover"
          format="webp"
          :sizes="index === 0 ? '100vw lg:45vw' : '100vw lg:22vw'"
          :loading="index === 0 ? 'eager' : 'lazy'"
          :fetchpriority="index === 0 ? 'high' : undefined"
          :class="PHOTO_ZOOM"
          class="absolute inset-0 size-full object-cover"
        />
      </button>
      <UButton
        v-if="photos.length > 1"
        :label="allLabel"
        icon="i-lucide-images"
        color="neutral"
        variant="solid"
        :class="`absolute end-3 bottom-3 ${ON_PHOTO}`"
        @click="show(0)"
      />
    </div>

    <UModal
      v-model:open="open"
      fullscreen
      :title="title"
      :description="`Photo ${current + 1} of ${photos.length}`"
      :ui="{ body: 'flex items-center px-0 sm:p-6', content: 'bg-default' }"
      :content="{ onOpenAutoFocus: focusViewer }"
    >
      <template #body>
        <UCarousel
          ref="viewer"
          v-slot="{ item }"
          :items="photos"
          :start-index="start"
          :arrows="photos.length > 1"
          aria-label="Photos"
          :breakpoints="STILL_FOR_REDUCED_MOTION"
          class="w-full"
          :prev="ARROW_BUTTON"
          :next="ARROW_BUTTON"
          :ui="{
            prev: `start-4 sm:start-4 ${ARROW_PLACE} ${ARROW}`,
            next: `end-4 sm:end-4 ${ARROW_PLACE} ${ARROW}`,
          }"
          @select="selected"
        >
          <figure class="flex h-[calc(100dvh-10rem)] flex-col items-center justify-center gap-3">
            <NuxtImg
              :src="item.url"
              :alt="item.alt"
              width="1600"
              format="webp"
              loading="lazy"
              class="min-h-0 max-w-full flex-1 object-contain sm:rounded-lg"
            />
            <figcaption
              class="flex min-h-10 items-center px-16 text-center text-sm text-pretty text-muted sm:min-h-0 sm:px-0"
            >
              {{ item.alt }}
            </figcaption>
          </figure>
        </UCarousel>
      </template>
    </UModal>
  </div>
</template>
