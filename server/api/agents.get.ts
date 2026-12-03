import { defineEventHandler } from "nuxt/server"

/** The agency's agents, by name. */
export default defineEventHandler(() => readAgents())
