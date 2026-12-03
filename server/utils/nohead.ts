import { Nohead } from "@nohead/sdk"

let client: Nohead | undefined

/**
 * The Nohead client the server routes read content with. The SDK reads the
 * key from NOHEAD_API_KEY, on the server only: it never reaches the browser.
 */
export function useNohead() {
  client ??= new Nohead()
  return client
}
