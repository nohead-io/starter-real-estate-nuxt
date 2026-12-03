// The photo layout's page meta (app/layouts/photo.vue).
declare module "#app" {
  interface PageMeta {
    /**
     * The photo layout's photo, on the left third. `position` is the part
     * kept where the frame crops it (CSS `object-position`, centred if unset).
     */
    photo?: { src: string; srcset: string; alt: string; position?: string }
  }
}

export {}
