import { Nohead } from "@nohead/sdk"

let client: Nohead | null | undefined

/**
 * The client the forms create records with: NOHEAD_FORM_KEY, a key with only
 * the records:write scope, which can't read anything. It stays on the server.
 * Null when it isn't set.
 */
export function useFormKey() {
  if (client === undefined) {
    const apiKey = process.env.NOHEAD_FORM_KEY
    client = apiKey ? new Nohead({ apiKey }) : null
  }
  return client
}
