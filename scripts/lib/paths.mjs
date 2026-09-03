/**
 * Per-page artefact paths for the research pipeline.
 *
 * Phase A wrote every artefact to one flat `raw/` directory, which was correct
 * while the homepage was the only subject. It stops being correct the moment a
 * second page is extracted: `verify-phase4.mjs` derives its expected strings
 * from `content.json` **at run time**, so an extraction run against another URL
 * would leave the homepage gate passing while measuring the wrong page's
 * content. A gate that silently changes its subject is worse than one that
 * fails.
 *
 * Artefacts are therefore namespaced by page slug — `raw/home/`, `raw/about/`.
 * Scripts select one with `--page=<slug>` or `PAGE=<slug>`; the default is
 * `home`, so every Phase A invocation keeps working unchanged.
 */

const SITE = 'docs/research/terratanganyikasafaris.com';
const SHOTS = 'docs/design-references/terratanganyikasafaris.com';

/** Every page the pipeline knows how to extract: slug → live URL. */
export const PAGES = {
  home: 'https://terratanganyikasafaris.com/',
  // "About Us" is a nav dropdown *parent*; the page itself is this slug.
  // `/about-us/` is a 404.
  about: 'https://terratanganyikasafaris.com/terra-tanganyika/',
  // `/faq/` and `/faqs` both 301 here, so the trailing slash is canonical —
  // which is the form `trailingSlash: true` already emits.
  faqs: 'https://terratanganyikasafaris.com/faqs/',
};

/**
 * The page slug for this run, from `--page=<slug>`, then `PAGE`, then `home`.
 * Throws on an unknown slug rather than defaulting, so a typo cannot quietly
 * write a new artefact tree that no gate reads.
 */
export function pageSlug(argv = process.argv) {
  const flag = argv.find((a) => a.startsWith('--page='))?.slice('--page='.length);
  const slug = flag || process.env.PAGE || 'home';
  if (!Object.hasOwn(PAGES, slug)) {
    throw new Error(
      `unknown page "${slug}" — known slugs: ${Object.keys(PAGES).join(', ')}`,
    );
  }
  return slug;
}

/** Live URL for a slug. */
export function pageUrl(slug = pageSlug()) {
  return PAGES[slug];
}

/** Artefact directory for a slug, e.g. `…/raw/about`. */
export function rawDir(slug = pageSlug()) {
  return `${SITE}/raw/${slug}`;
}

/**
 * Captures of the **live site** for a slug, e.g. `…/terratanganyikasafaris.com/about`.
 *
 * Namespaced for the same reason `rawDir` is: `recon.mjs` names its output by
 * viewport (`desktop-1440-full.png`), so a second page would overwrite the first
 * page's reference images while every filename stayed valid.
 *
 * Screenshots of **our build** (`phase4-homepage.png` and friends) stay at the
 * top level — they are named by phase, not by viewport, and already collide with
 * nothing.
 */
export function shotsDir(slug = pageSlug()) {
  return `${SHOTS}/${slug}`;
}

/**
 * Positional arguments with `--flags` removed.
 *
 * The Phase A scripts read `process.argv[2]` as a URL. Without this, invoking
 * one as `node scripts/recon.mjs --page=about` would use the literal string
 * `--page=about` as the URL and fail somewhere far from the cause.
 */
export function positionals(argv = process.argv) {
  return argv.slice(2).filter((a) => !a.startsWith('--'));
}
