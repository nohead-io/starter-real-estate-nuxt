/** A card's cover as Nuxt Image asks for it: ListingCard shows it, SearchResults loads it ahead. */
export const CARD_IMAGE = {
  width: 600,
  height: 400,
  fit: "cover",
  format: "webp",
  sizes: "100vw sm:50vw lg:400px",
} as const

/**
 * A photo's frame: its corners, the grey shown while it loads, and a faint
 * edge drawn on the frame above the photo, so the edge stays put while the
 * photo grows (PHOTO_ZOOM).
 */
export const PHOTO_FRAME =
  "relative overflow-hidden rounded-lg bg-elevated after:pointer-events-none after:absolute after:inset-0 after:rounded-lg after:ring-1 after:ring-black/10 after:ring-inset dark:after:ring-white/10"

/** A framed photo grows a little while its card (a `group`) is pointed at, unless motion is reduced. */
export const PHOTO_ZOOM =
  "transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none motion-reduce:group-hover:scale-100"

/**
 * A portrait: round, grey while it loads, with the photos' faint edge
 * (PHOTO_FRAME), drawn as an inset outline as an image can't have `::after`.
 */
export const PORTRAIT =
  "rounded-full bg-elevated object-cover outline -outline-offset-1 outline-black/10 dark:outline-white/10"
