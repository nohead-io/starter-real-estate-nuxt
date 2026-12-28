import { defineEventHandler } from "nuxt/server"

/**
 * Whether the site takes questions, which needs the form's key. A home's page
 * asks from the browser: the pages are pre-rendered, and this way the build
 * needs no key that writes, and adding or removing it shows at once.
 */
export default defineEventHandler(() => ({ open: Boolean(useFormKey()) }))
