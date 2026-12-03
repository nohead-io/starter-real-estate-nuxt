// A home's page, rendered on the server: notes whether it's for sale or to
// rent before anything renders, so the header can show which list it belongs
// to (AppHeader.vue). The server renders the header before the page has read
// its listing, so it reads it here too: once at build for a pre-rendered page,
// and a second read for a page the Worker renders (a home published since the
// last build). In the browser the page notes it from its own read.
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.client) return
  const deal = useState<"Sale" | "Rent" | undefined>("listing-deal")
  try {
    const { slug } = to.params as { slug: string }
    const listing = await $fetch(`/api/listings/${slug}`)
    deal.value = listing.deal
  } catch {
    deal.value = undefined // the page shows its error
  }
})
