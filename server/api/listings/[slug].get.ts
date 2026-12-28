import { createError, defineEventHandler, getRouterParam } from "nuxt/server"

/** One published listing, by slug, for its page, and whether the page takes questions: it needs the form's key. */
export default defineEventHandler(async (event) => {
  const listing = await readListing(getRouterParam(event, "slug") ?? "")
  if (!listing) throw createError({ status: 404, message: "No such listing" })
  return { ...listing, takesQuestions: Boolean(useFormKey()) }
})
