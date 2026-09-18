# Terra Tanganyika Safaris

A static Astro website with 12 main pages, a journey catalogue with 90 individual itinerary pages, a custom 404 page, locally hosted fonts and responsive WebP photographs. Page content is rendered at build time; small browser scripts handle navigation, catalogue filtering and email drafts.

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

## Itineraries

The catalogue at `/itineraries/` and every `/itineraries/<slug>/` page are built from `src/content/itineraries`:

```text
src/content/itineraries/
├── index.ts        # Types, filter vocabulary, shared inclusions, derived helpers
├── programmes.ts   # GENERATED — day-by-day, inclusions and price tiers, keyed by source slug
├── northern.ts     # Editorial records: title, summary, overview, highlights, tags, image
├── southern.ts
├── western.ts
├── coast.ts
└── across.ts
```

The region files are hand-written and are where copy changes belong. `programmes.ts` is rebuilt from
the sourced catalogue by `npm run itineraries:data` (`scripts/build-itineraries.mjs`), which also holds
the copy-correction rewrite table; edit the script rather than the generated file. A record carrying
`status: 'draft'` is deliberately withheld — it appears in neither the catalogue nor the routes — and
its `hold` field records why.

## Verify

```sh
npm run check
npm run build
npm run start
```

In another terminal, run `npm run verify`. The browser audit requires Playwright Chromium (`npx playwright install chromium` on a fresh machine). It checks all 12 main pages at phone, tablet and desktop widths, image loading, all four manifesto scenes, font/favicon/social image URLs, internal routes and anchors, navigation keyboard behavior, FAQs and the enquiry draft flow. Screenshots and a JSON report are saved under `.planning/2026-09-05-terra-rebuild/browser`. Set `TERRA_URL` to audit a different local preview URL and `TERRA_ARTIFACT_DIR` to choose a different report directory.

## Deploy

`npm run build` produces `dist/`. `npm run start` previews that production output locally.

The existing Cloudflare Worker name is `terra`; `wrangler.toml` serves static assets from `dist/` and uses `404.html` for missing pages. Run `npm run deploy:check` to validate the deployment bundle without publishing. When ready to publish, `npm run deploy` checks, builds and deploys using your Cloudflare credentials. For another static host, use build command `npm run build` and publish directory `dist` with Node 22.12 or newer. No server adapter is required for this static output ([Astro deployment guide](https://docs.astro.build/en/guides/deploy/cloudflare/)).

## Enquiries

The contact form prepares an email draft addressed to the team. Visitors review and send it in their email app, or copy the message. It does not submit to a backend or send mail automatically.

## Migration archive

The previous Next.js source and configuration, including uncommitted work, were preserved locally in `old/next-before-astro-2026-09-05/` (git-ignored). The old `rebuild/` staging directory is also ignored; the active Astro application now lives at the repository root. Neither archive is a build input.
