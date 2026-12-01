# Terra Tanganyika Safaris

A static Astro website built around the Terra Tanganyika catalogue (*Undiscovered Tanzania and Classic — safari meets sea*): 8 journey pages in two collections, 17 park pages, a season chart, travel information, our story and contacts, plus a custom 404 page, locally hosted fonts and responsive WebP photographs. Page content is rendered at build time; small browser scripts handle navigation, the home slideshow and email drafts.

## Develop

Use Node.js 22.12 or newer and npm 9.6.5 or newer (`nvm use` selects Node 22).

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Routes live in `src/pages`, shared UI in `src/components`, copy in `src/content`, photographs in `src/assets/images`, and global styles in `src/styles/global.css`. Files in `public` are copied unchanged.

## Web assets

```text
src/assets/images/          # Source images; Astro generates responsive WebP output
├── backgrounds/            # Decorative textures
├── culture/                # Hosts, communities and guided visits
├── destinations/
│   ├── coast/
│   ├── north/
│   ├── south/
│   └── west/
├── editorial/              # Press and publication imagery
├── manifesto/              # The four homepage slideshow photographs
├── safari/                 # Vehicles, aircraft and camp scenes
├── trekking/               # Mountains and trekking routes
└── wildlife/               # Wildlife photographs shared across pages

public/
├── favicon.svg             # Conventional root URL: /favicon.svg
└── assets/                 # Files served at stable /assets/... URLs
    ├── brand/              # Terra logo
    ├── fonts/              # Locally hosted WOFF2 fonts
    ├── partners/           # TANAPA, TATO and TTB logos
    └── social/             # Social sharing preview image
```

Use lowercase, descriptive filenames separated by hyphens. Keep each photograph in one source folder, even when multiple pages use it.

Keep an original-to-asset mapping for supplied batches such as `some assets/`, and account for the full requested batch. Move photographs into the appropriate source folder before using them. For identical duplicates, verify the file hashes and reuse the existing source. Describe the subject without adding an unconfirmed location.

Reference its path relative to `src/assets/images` in `Photo`:

```astro
<Photo name="destinations/north/serengeti-safari.jpg" alt="A safari vehicle among buffalo on the Serengeti plains" />
```

The manifesto imports its four images directly from `src/assets/images/manifesto/`. Replace an image at its existing path to retain all references; if renaming or moving it, update its imports or `Photo` names. `npm run build` catches missing source photographs. Do not create another root `assets/` folder or copy source photographs into `public`; the social preview is the deliberate exception because it needs a stable public URL. Generated files in `dist/_astro/` are build output and should not be edited.

### Photograph sources and credits

Externally sourced photographs come from Wikimedia Commons, Flickr and credited contributors. Every one has a row in `src/content/credits.ts` (file path, title, photographer, licence, link to the original), which renders at `/photo-credits/`, linked from the footer colophon. Follow the licence recorded for each photograph; CC BY and CC BY-SA require attribution, and CC BY-SA also governs adaptations. The CC BY-ND Engare Sero photograph is displayed in full without cropping.

If you add, replace or remove one of these photographs, update `credits.ts` in the same change. If you replace one with a Terra Tanganyika original, delete its row. Verify the depicted destination and avoid duplicating photographs already in the source library. The Wami-Mbiki itinerary uses an illustrative wildlife photograph from Mikumi, with its actual location identified in the alt text and visible `imageCaption`.

All current image placements are filled. Any future design placeholder awaiting a photograph should use `class="placeholder"` with an `image needed · …` brief describing the shot. Filled frames use `class="shot"` wrapping a `Photo`.

Original website downloads, design screenshots and documents outside `src` and `public` are reference material, not build inputs. Duplicate public photographs and the retired WordPress `copy-assets.mjs` script are preserved locally under `old/assets-before-organization-2026-09-07/` (git-ignored). That script belongs to the archived migration workflow and should not be used to populate the current site.

## Catalogue content

Every journey, park, lodge, season and travel-information page is built from `src/content/catalogue`, transcribed from the English catalogue (`Terra_Tanganyika_Safari_Catalogue_EN.pdf`; the `…_Final.pdf` is the Italian edition of the same pages):

```text
src/content/catalogue/
├── index.ts        # Collections, "Why Tanzania", lookups, and build-time integrity checks
├── journeys.ts     # The 8 journeys: collection, nickname, day-by-day, parks, lodges
├── parks.ts        # The 17 park profiles
├── lodges.ts       # The 16 hotels and lodges named in the journeys
├── seasons.ts      # The park-by-month chart (catalogue p. 3)
└── travel-info.ts  # Technical and useful information
```

Copy is edited from the catalogue only — no new facts — and written for travellers from anywhere (no Italy-specific flights, guides or visa lines). `index.ts` throws at build time on a broken park or lodge slug, a missing photograph, a season row without 12 months, or Italy-specific/weekday wording, so `npm run build` fails rather than shipping it.

Removed pages (the regional destination pages, the 90 earlier itineraries, Kilimanjaro trekking, cultural encounters, FAQs, Save the Mountains) redirect with 301s from `public/_redirects`. The rules were generated from the previous build's route list; the generator is kept at `.planning/2026-12-01-catalogue-retransform/redirects-generator.mjs`.

## Verify

```sh
npm run check
npm run build
npm run verify
```

`npm run verify` (`scripts/verify-catalogue.mjs`) reads `dist/` and fails on a broken internal link, a redirect whose target is missing or whose source is still a live page, old-story or Italy-specific copy, or anything other than 8 journey and 17 park pages. To test the redirects themselves, serve `dist/` with `npx wrangler dev` and request an old URL such as `/mt-trekking/`.

## Deploy

`npm run build` produces `dist/`. `npm run start` previews that production output locally.

The existing Cloudflare Worker name is `terra`; `wrangler.toml` serves static assets from `dist/` and uses `404.html` for missing pages. Run `npm run deploy:check` to validate the deployment bundle without publishing. When ready to publish, `npm run deploy` checks, builds and deploys using your Cloudflare credentials. For another static host, use build command `npm run build` and publish directory `dist` with Node 22.12 or newer. No server adapter is required for this static output ([Astro deployment guide](https://docs.astro.build/en/guides/deploy/cloudflare/)).

## Enquiries

The contact form prepares an email draft addressed to the team. On a journey page, Enquire starts the draft from that journey's name; `/contacts/?journey=<slug>` preselects it. Visitors review and send it in their email app, or copy the message. It does not submit to a backend or send mail automatically.

## Migration archive

The previous Next.js source and configuration, including uncommitted work, were preserved locally in `old/next-before-astro-2026-09-05/` (git-ignored). The old `rebuild/` staging directory is also ignored; the active Astro application now lives at the repository root. Neither archive is a build input.
