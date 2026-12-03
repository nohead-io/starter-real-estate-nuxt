const pounds = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
})

/** A listing's price: the asking price, or the rent a month ("a month" kept on one line). */
export function priceOf({ price, deal }: { price: number; deal: "Sale" | "Rent" }) {
  return deal === "Rent" ? `${pounds.format(price)} a\u00a0month` : pounds.format(price)
}

/** Bedrooms, with a studio for none. */
export function bedroomsOf(bedrooms: number) {
  if (bedrooms === 0) return "Studio"
  return bedrooms === 1 ? "1 bedroom" : `${bedrooms} bedrooms`
}
