import { defineEventHandler } from "nuxt/server"

/** Every neighbourhood, by name. */
export default defineEventHandler(() => readNeighbourhoods())
