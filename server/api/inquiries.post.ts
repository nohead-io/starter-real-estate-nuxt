import { ValidationError } from "@nohead/sdk"
import { defineEventHandler, readBody, useRuntimeConfig } from "nuxt/server"
import type { InquiryField, InquiryResult } from "#shared/types/listing"

const FIELDS: InquiryField[] = ["name", "email", "phone", "message"]

/** The most a message's request may weigh: the fields' limits, several times over. */
const MAX_BYTES = 32 * 1024

/**
 * Sends a message about a listing: creates an unpublished record in the
 * inquiries collection, with the form key, which the site's own key and the
 * search token can't read. Bots are kept out twice: a field people never see
 * (bots fill in every field they find), and Cloudflare Turnstile, when its
 * keys are set, which checks the visitor's browser.
 */
export default defineEventHandler(async (event): Promise<InquiryResult> => {
  // Refused before it's read: a browser's form always says how long its body
  // is. Answered like the form's other problems, so the form shows it.
  const length = Number(event.req.headers.get("content-length") ?? NaN)
  if (!(length <= MAX_BYTES)) {
    return { sent: false, error: "This message is too long to send. Shorten it, then send it again." }
  }

  const body = (await readBody<Record<string, unknown>>(event)) ?? {}
  const text = (name: string) => (typeof body[name] === "string" ? body[name].trim() : "")

  // A bot that fills in the hidden field is told its message was sent, so it doesn't try again.
  if (text("website")) return { sent: true }

  if (useRuntimeConfig().turnstile.secretKey) {
    const check = await verifyTurnstileToken(text("turnstile")).catch(() => ({ success: false }))
    if (!check.success)
      return {
        sent: false,
        error: "This browser couldn’t be checked. Wait for the check to finish, then send it again.",
      }
  }

  const page = await useNohead().records.list("listings", { filter: { slug: text("listing") }, limit: 1 })
  const listing = page.data[0]
  if (!listing) return { sent: false, error: "This home is no longer listed." }

  const nohead = useFormKey()
  if (!nohead)
    return {
      sent: false,
      error: "Questions can’t be sent from this page at the moment. Call or email the agent instead.",
    }

  const values = Object.fromEntries(FIELDS.map((field) => [field, text(field) || undefined]))
  try {
    await nohead.records.create("inquiries", { data: { listing: listing.id, ...values } })
  } catch (error) {
    if (error instanceof ValidationError) {
      // Each field's first problem, for the fields the visitor fills in.
      const errors = Object.fromEntries(
        Object.entries(error.fieldErrors).filter(([field]) => FIELDS.includes(field as InquiryField))
      )
      if (Object.keys(errors).length > 0) return { sent: false, errors }
    }
    console.error(error)
    return { sent: false, error: "Your message couldn’t be sent. Try again in a moment." }
  }
  return { sent: true }
})
