const pounds = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
})
const short = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  notation: "compact",
  maximumFractionDigits: 2,
})

/** A listing's price: the asking price, or the rent a month ("a month" kept on one line). */
export function priceOf({ price, deal }: { price: number; deal: "Sale" | "Rent" }) {
  return deal === "Rent" ? `${pounds.format(price)} a\u00a0month` : pounds.format(price)
}

/** An amount short enough for a filter: £1.65m for a house, £2,350 for a rent. */
export function amountOf(price: number) {
  return price >= 100_000 ? short.format(price) : pounds.format(price)
}

/** A price short enough for a map's tag: £1.65M, or £2,350 pcm. */
export function shortPriceOf({ price, deal }: { price: number; deal: "Sale" | "Rent" }) {
  return deal === "Rent" ? `${pounds.format(price)} pcm` : short.format(price)
}

/** Bedrooms, with a studio for none. */
export function bedroomsOf(bedrooms: number) {
  if (bedrooms === 0) return "Studio"
  return bedrooms === 1 ? "1 bedroom" : `${bedrooms} bedrooms`
}
