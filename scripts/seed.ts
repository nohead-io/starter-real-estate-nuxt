// Uploads the demo content in seed/ to a Nohead project and publishes it:
// neighbourhoods, agents and listings, with their photos.
//
// Push the schema first, then run it once with a key that can write records
// and assets (records:read, records:write, assets:write):
//
//   pnpm nohead schema push --yes
//   NOHEAD_SEED_KEY=... pnpm seed
//
// It creates what is missing and leaves records that already exist alone,
// matched by slug, so running it again is safe and never overwrites edits.
import { openAsBlob } from "node:fs"
import { readdir, readFile } from "node:fs/promises"
import { basename, join } from "node:path"
import { Nohead } from "@nohead/sdk"
import { parse } from "yaml"

// A key of its own, never the site's: NOHEAD_API_KEY can't write.
const apiKey = process.env.NOHEAD_SEED_KEY
if (!apiKey)
  throw new Error(
    "NOHEAD_SEED_KEY isn't set: create the key described in the README, under “The demo content”."
  )
const nohead = new Nohead({ apiKey })
const seed = join(import.meta.dirname, "..", "seed")

interface Photo {
  image: string
  alt: string
}

/** A Markdown file's YAML front matter and its body. */
async function markdown(path: string) {
  const text = await readFile(path, "utf8")
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text)
  if (!match) throw new Error(`${path} has no front matter`)
  return { data: parse(match[1]!), body: match[2]!.trim() }
}

/** A YAML file's list. */
async function list<T>(file: string) {
  return parse(await readFile(join(seed, file), "utf8")) as T[]
}

/** The record being built's uploads, removed again if it isn't created. */
let uploads: string[] = []

/** Uploads a photo a seed file names (its path relative to seed/), with its alt text. */
async function upload({ image, alt }: Photo) {
  const path = join(seed, image)
  const asset = await nohead.assets.upload(await openAsBlob(path), { filename: basename(path), alt })
  uploads.push(asset.id)
  return asset.id
}

/**
 * Creates each record the collection doesn't have yet (by slug), published.
 * Returns every slug's record ID, new and old.
 */
async function sync<T>(
  collection: string,
  items: T[],
  slugOf: (item: T) => string,
  dataOf: (item: T) => Promise<Record<string, unknown>>
) {
  const ids = new Map<string, string>()
  for await (const record of nohead.records.list(collection)) {
    ids.set(String(record.data.slug), record.id)
  }
  let created = 0
  for (const item of items) {
    const slug = slugOf(item)
    if (ids.has(slug)) continue
    uploads = []
    let record
    try {
      record = await nohead.records.create(collection, { data: await dataOf(item), publish: true })
    } catch (error) {
      // Don't leave its photos behind; the next run uploads them again.
      await Promise.all(uploads.map((id) => nohead.assets.delete(id).catch(() => {})))
      throw error
    }
    ids.set(slug, record.id)
    created++
    console.log(`  + ${collection}/${slug}`)
  }
  console.log(`${collection}: ${created} created, ${items.length - created} already there`)
  return ids
}

/** The record ID of the entry a seed file names by slug. */
function idOf(ids: Map<string, string>, slug: string, what: string) {
  const id = ids.get(slug)
  if (!id) throw new Error(`${what} "${slug}" isn't in seed/.`)
  return id
}

interface Neighbourhood {
  name: string
  slug: string
  photo: Photo
  summary: string
}

const neighbourhoods = await sync(
  "neighbourhoods",
  await list<Neighbourhood>("neighbourhoods.yaml"),
  (neighbourhood) => neighbourhood.slug,
  async (neighbourhood) => ({ ...neighbourhood, photo: await upload(neighbourhood.photo) })
)

interface Agent {
  name: string
  slug: string
  photo: Photo
  phone: string
  email: string
  bio: string
}

const agents = await sync(
  "agents",
  await list<Agent>("agents.yaml"),
  (agent) => agent.slug,
  async (agent) => ({ ...agent, photo: await upload(agent.photo) })
)

/**
 * The listings' dates, moved forward together so the newest was listed
 * today: the demo homes are recent whenever the project is seeded.
 */
function movedForward(dates: string[]) {
  const day = 24 * 60 * 60 * 1000
  const newest = Math.max(...dates.map((date) => Date.parse(date)))
  const shift = Math.max(0, Math.floor((Date.now() - newest) / day)) * day
  return (date: string) => new Date(Date.parse(date) + shift).toISOString().slice(0, 10)
}

const listingFiles = (await readdir(join(seed, "listings"))).filter((file) => file.endsWith(".md")).sort()
const listings = await Promise.all(listingFiles.map((file) => markdown(join(seed, "listings", file))))
const moved = movedForward(listings.map(({ data }) => data.listed_on))
await sync(
  "listings",
  listings,
  ({ data }) => data.slug,
  async ({ data, body }) => {
    const photos: string[] = []
    // One at a time, so the photos keep their order.
    for (const photo of data.photos as Photo[]) photos.push(await upload(photo))
    return {
      ...data,
      listed_on: moved(data.listed_on),
      neighbourhood: idOf(neighbourhoods, data.neighbourhood, `Listing ${data.slug}'s neighbourhood`),
      agent: idOf(agents, data.agent, `Listing ${data.slug}'s agent`),
      photos,
      description: body,
    }
  }
)
