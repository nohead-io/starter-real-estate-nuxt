# Nohead real estate starter

![A home's page in the starter: "Penthouse on Greenwich Peninsula" at £4,200 a month, with towers around a dock and two rooms in a photo gallery, its facts, its description and its agent, beside a map of the peninsula with its price on it](.github/preview.webp)

An estate agency's website built with [Nuxt](https://nuxt.com) on [Cloudflare Workers](https://workers.cloudflare.com), for content kept in [Nohead](https://nohead.io): homes for sale and to rent, the neighbourhoods they're in and the agents who sell them, with search, filters and a map. Copy it, connect it to your own Nohead project, and replace the homes with your own.

The demo is Sash & Brick, an agency in north, east and south-east London. The neighbourhoods are real; the agency, its homes and its agents are invented.

## What it shows

- **Homes for sale and to rent** on the home page, beside a map of London with each home's price on it. Pointing at a home's card picks out its tag on the map, and a tag opens its home.
- **Search and filters** with Nohead's [public search](https://docs.nohead.io/guides/public-search) and [Vue InstantSearch](https://www.algolia.com/doc/guides/building-search-ui/what-is-instantsearch/vue/): type to search, and narrow the homes by type, neighbourhood, bedrooms, price and floor area, the types and neighbourhoods showing how many homes each leaves, and sort them by date, price or floor area ([`sortable` fields](https://docs.nohead.io/guides/public-search#filter-and-sort)). The filters open in a box under the search, the list and the map changing as they are chosen, and in a drawer on a phone. "Search as I move the map" keeps the list to the homes in view. The search, filters and order are kept in the page's address (`/rent?area=Hackney&beds=2&sort=price-asc`), so Back from a home returns to them and a filtered list can be shared.
- **A page for each home:** its photos, opened full screen in a viewer; its facts; its description, written as rich text and read as HTML; and its agent, with their photo and a question form. The listing, its photos, its neighbourhood, its agent and the agent's photo come in one request ([`expand`](https://docs.nohead.io/guides/reading-content#embed-related-records-and-assets) with `agent.photo`).
- **Questions from visitors:** the form on each home's page goes to a server route, [`server/api/inquiries.post.ts`](server/api/inquiries.post.ts), that creates an unpublished inquiry with a key of its own, which never leaves the server. Nohead checks the fields, and the form shows its messages as they are. Bots are kept out by a hidden field and, once its keys are set, [Cloudflare Turnstile](https://developers.cloudflare.com/turnstile/). The form opens with a note that it's a demo: delete it for your own site.
- **A page for each neighbourhood**, with its photo, its summary and its homes on the map, and a page listing them all.
- **An about page**, [`/about`](app/pages/about.vue): the agency's story and its agents, then what the demo shows and how it's made. It's written in code, as an agency's story is its own to tell: rewrite it for yours. A home's page ends with a line saying the agency and its homes are made up ([`app/pages/listings/[slug].vue`](app/pages/listings/%5Bslug%5D.vue)): delete it for your own site.
- **Ready to be found and shared:** a sitemap and `robots.txt` at the site's own address ([`server/routes`](server/routes)), and a share image on every page: a home's or a neighbourhood's photo, and [`public/og.jpg`](public/og.jpg) elsewhere. The share image and the icons in [`public/`](public) are Sash & Brick's: replace them with your own.
- **Pages built ahead:** every page is pre-rendered when the site is built, with the content it shows, and served as a file from Cloudflare's network, so it loads as fast wherever a visitor is. A webhook rebuilds the site when content is published ([below](#rebuilding-when-content-is-published)). The Worker renders what wasn't built, such as a home published since, and takes the question form's messages.

The site reads its content from Nohead in one place, [`server/utils/reads.ts`](server/utils/reads.ts), with [`@nohead/sdk`](https://github.com/nohead-io/nohead-typescript), and shows images through Nohead's [image CDN](https://docs.nohead.io/guides/images), which resizes them for each place they appear ([`app/providers/nohead.ts`](app/providers/nohead.ts)).

## The content model

[`nohead.schema.yaml`](nohead.schema.yaml) is the Nohead project's content model as code: the listings, the agents and the neighbourhoods the site shows, and the inquiries visitors send, which stay unpublished. The [Nohead CLI](https://github.com/nohead-io/nohead-cli) pushes it to a project ([Schema as code](https://docs.nohead.io/guides/schema-as-code)):

```bash
pnpm nohead login
pnpm nohead schema diff   # what would change
pnpm nohead schema push   # change it
```

`pnpm nohead schema pull` writes the project's model back to the file, after a change made in the web app.

`pnpm nohead schema types` writes a TypeScript interface for each collection from the file, to [`nohead-types.d.ts`](nohead-types.d.ts), which types what the site reads ([Typed record data](https://docs.nohead.io/sdks/typescript#typed-record-data)). Run it after changing the model: CI fails while the two differ.

## The demo content

[`scripts/seed.ts`](scripts/seed.ts) uploads the demo content in `seed/` to a project and publishes it: the neighbourhoods, the agents and the listings, with their photos. Push the schema first, then run it with a key of its own that can write: under **API keys**, create one with **Published records only** off and the **Read records**, **Write and publish records** and **Upload assets** scopes.

```bash
NOHEAD_SEED_KEY=nohead_sk_... pnpm seed
```

Revoke the key when you're done: the site doesn't use it.

It creates what's missing and leaves what's already there alone, matched by slug, so running it again is safe and never overwrites your edits.

## Keys

The site needs one key from your Nohead project, an [API key](https://docs.nohead.io/guides/api-keys). In the web app, under **API keys**, choose **New API key**, name it, tick **Read schema** and leave the rest as it is. Set it in `.env` (copy [`.env.example`](.env.example)):

```bash
NOHEAD_API_KEY=nohead_pk_...
```

It can only read, and only what's published.

The rest is optional. Add each one when you want what it's for:

- **Search and filters:** a search token, `NOHEAD_SEARCH_TOKEN`, from the project's **Search tokens** page. It is public: it goes in the page, and finds only the published listings. Without it, the home page shows every home in the list and on the map.
- **Questions from visitors:** a second API key, `NOHEAD_FORM_KEY`, with **Published records only** off and only the **Write and publish records** scope. Without it, a home's page leaves the question form out, and shows its agent's phone and email.

The form has a key of its own so that the site's can stay read-only. The form key can't read anything, but it can change and publish any record, so keep it on the server. The server route picks the fields it sets, so a visitor can only send a question. Questions stay unpublished: the site's key and the search token can't see them, while your team reads them in the web app.

`NUXT_PUBLIC_SITE_URL` is the site's address, such as `https://example.com`, for its canonical links, share images, sitemap and `robots.txt`: a build that pre-renders the pages needs it. `NUXT_PUBLIC_TURNSTILE_SITE_KEY` and `NUXT_TURNSTILE_SECRET_KEY` are a [Turnstile widget](https://developers.cloudflare.com/turnstile/get-started/)'s keys, for the question form; without them, the form keeps bots out with its hidden field only. The form has no rate limit of its own: on a busy site, add one in front of it, such as a [rate limiting rule](https://developers.cloudflare.com/waf/rate-limiting-rules/).

## Deploying to Cloudflare Workers

Push the schema and seed the project first ([above](#the-content-model)). Then deploy with the button, which copies this repository into your GitHub account, creates the Worker, deploys on every push, and asks for the [keys](#keys). The site runs with only `NOHEAD_API_KEY`.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/nohead-io/starter-real-estate-nuxt)

The button can't ask for build variables, so its first build pre-renders nothing, and the Worker renders every page. To build the pages ahead, add these in the Worker's **Settings → Build → Build variables and secrets**, then build again:

- `NOHEAD_API_KEY`, the same as the Worker's
- `NUXT_PUBLIC_SITE_URL`: the site's address, your domain once it's attached (until then, its `workers.dev` address)
- `NOHEAD_SEARCH_TOKEN`, `NOHEAD_FORM_KEY` and `NUXT_PUBLIC_TURNSTILE_SITE_KEY`, if the Worker has them: the built pages have search and the question form only if the build does

Or build the site and deploy it yourself with [Wrangler](https://developers.cloudflare.com/workers/wrangler/), which [`wrangler.jsonc`](wrangler.jsonc) configures. The build reads `.env`, and pre-renders the pages when it has `NOHEAD_API_KEY` and `NUXT_PUBLIC_SITE_URL`:

```bash
pnpm build
pnpm wrangler deploy
```

The first deploy creates the Worker. It needs the [site's key](#keys) too, for the pages it renders: set it as a secret, which asks for its value:

```bash
pnpm wrangler secret put NOHEAD_API_KEY
```

Do the same for `NOHEAD_SEARCH_TOKEN` and `NOHEAD_FORM_KEY` if you use them.

To deploy on every push instead, connect the repository with [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/): `pnpm build` as the build command, `pnpm wrangler deploy` as the deploy command, and the build variables above.

## Rebuilding when content is published

Pages are pre-rendered when the site is built, so a change published in Nohead reaches them with the next build. With Workers Builds connected (the button connects it), create a deploy hook in the Worker's **Settings → Build → Deploy Hooks**, then a [webhook](https://docs.nohead.io/guides/webhooks) that calls it: in the web app, under **Webhooks**, add one with

- **URL:** the deploy hook's
- **Events:** all of them (**All events**): with Published content only on, that's changes to published records and the assets they use
- **Published content only:** on, so drafts and other unpublished changes don't rebuild the site

An edit shows once the build is done, in a minute or two. A site deployed by hand shows it when you build and deploy again. Every publish is a build, so on a site that publishes all day, keep an eye on Workers Builds' [build minutes](https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/).

## Passing questions on

Questions arrive in your project's Inquiries collection, each with the home it's about, where your team reads them in the web app. To send each one on as it arrives, to the agent's inbox or a chat channel, add a second webhook, for `record.created` events with **Published content only** off, pointing at a service of yours. It receives every record created, so it keeps the ones in the Inquiries collection and forwards them however suits you.

## Development

It needs Node 26 or newer and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev             # http://localhost:3000
pnpm check           # types
pnpm lint            # ESLint
pnpm format          # Prettier
```

`pnpm dev` reads the content from Nohead on each request. To run the site on the Workers runtime as it's deployed, pre-rendered, set `NUXT_PUBLIC_SITE_URL=http://localhost:8787` in `.env`, then:

```bash
pnpm build
pnpm wrangler dev --env-file .env
```

## Credits

The typeface is [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), under the SIL Open Font License. The interface uses [Nuxt UI](https://ui.nuxt.com) and icons from [Lucide](https://lucide.dev). The map is drawn by [MapLibre GL JS](https://maplibre.org) with [OpenFreeMap](https://openfreemap.org)'s tiles, from [OpenMapTiles](https://openmaptiles.org) and [OpenStreetMap](https://www.openstreetmap.org/copyright)'s data. The photos are from [Unsplash](https://unsplash.com), credited in [`seed/images/README.md`](seed/images/README.md), and the about page's is by insung yoon. The agents' portraits are AI-generated, from [UI Faces](https://uifaces.co): they are not real people.

## License

[MIT](LICENSE).
